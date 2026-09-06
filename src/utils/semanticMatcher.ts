/**
 * Semantic Answer Matching Utility for KidBloom
 * Strictly validates child's speech input against expected target answer(s)
 * using similarity metrics (Levenshtein distance, Token overlap, Target inclusion).
 * 
 * Strict Threshold: 0.80 (80%). Anything below is rejected.
 */

export interface SemanticMatchResult {
  score: number;             // Similarity score between 0.00 and 1.00
  isMatch: boolean;           // True if score >= threshold (0.80)
  targetAnswer: string;       // Primary expected answer
  cleanedSpoken: string;      // Normalized spoken text
  feedbackMessage: string;    // Child-friendly feedback string
}

// Common filler words to strip for natural child speech evaluation
const FILLER_WORDS = [
  'a', 'an', 'the', 'is', 'it', 'this', 'that', 'i', 'see', 'think',
  'like', 'um', 'uh', 'looks', 'called', 'answer', 'word'
];

/**
 * Normalizes input text by converting to lowercase, removing punctuation,
 * and optionally stripping common child speech filler words.
 */
export function normalizeText(text: string, stripFillers = false): string {
  if (!text) return '';
  let cleaned = text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?'"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (stripFillers) {
    const words = cleaned.split(' ').filter(w => !FILLER_WORDS.includes(w));
    if (words.length > 0) {
      cleaned = words.join(' ');
    }
  }

  return cleaned;
}

/**
 * Calculates Levenshtein Distance between two strings
 */
function levenshteinDistance(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Calculates Normalized String Similarity ratio (0.0 to 1.0)
 */
function stringSimilarity(str1: string, str2: string): number {
  if (str1 === str2) return 1.0;
  if (!str1 || !str2) return 0.0;

  const maxLen = Math.max(str1.length, str2.length);
  if (maxLen === 0) return 1.0;

  const dist = levenshteinDistance(str1, str2);
  return 1.0 - dist / maxLen;
}

/**
 * Calculates Token Set Similarity ratio
 */
function tokenSetSimilarity(spoken: string, target: string): number {
  const spokenTokens = new Set(spoken.split(' ').filter(Boolean));
  const targetTokens = new Set(target.split(' ').filter(Boolean));

  if (targetTokens.size === 0) return 0;

  let intersectionCount = 0;
  targetTokens.forEach(token => {
    // Check exact token or high token similarity
    let bestMatch = 0;
    spokenTokens.forEach(spToken => {
      const sim = stringSimilarity(spToken, token);
      if (sim > bestMatch) bestMatch = sim;
    });
    if (bestMatch >= 0.8) {
      intersectionCount += 1;
    }
  });

  return intersectionCount / targetTokens.size;
}

/**
 * Evaluates spoken transcript against expected answer(s)
 * @param spokenTranscript - What the child said (from speech recognition)
 * @param expectedAnswer - Single target string or array of acceptable targets (e.g. ["Apple", "An apple"])
 * @param threshold - Minimum similarity score required to accept (Default: 0.80)
 */
export function calculateSemanticSimilarity(
  spokenTranscript: string,
  expectedAnswer: string | string[],
  threshold = 0.80
): SemanticMatchResult {
  const targets = Array.isArray(expectedAnswer) ? expectedAnswer : [expectedAnswer];
  const primaryTarget = targets[0] || '';

  const rawSpoken = spokenTranscript ? spokenTranscript.trim() : '';
  const cleanedSpoken = normalizeText(rawSpoken, false);
  const strippedSpoken = normalizeText(rawSpoken, true);

  if (!cleanedSpoken || cleanedSpoken.length === 0) {
    return {
      score: 0,
      isMatch: false,
      targetAnswer: primaryTarget,
      cleanedSpoken: '',
      feedbackMessage: `❌ Incorrect\nExpected Answer: ${primaryTarget}\nPlease try again.`
    };
  }

  let maxScore = 0;

  for (const target of targets) {
    const cleanedTarget = normalizeText(target, false);
    const strippedTarget = normalizeText(target, true);

    // 1. Exact string match
    if (cleanedSpoken === cleanedTarget || strippedSpoken === strippedTarget) {
      maxScore = 1.0;
      break;
    }

    // 2. Substring word inclusion check (e.g., child says "I see a brown bear", target is "Bear")
    const spokenWords = cleanedSpoken.split(' ');
    const isExactWordPresent = spokenWords.some(w => {
      return normalizeText(w) === strippedTarget || stringSimilarity(normalizeText(w), strippedTarget) >= 0.85;
    });

    if (isExactWordPresent) {
      maxScore = Math.max(maxScore, 0.95);
    }

    // 3. String & Token similarity
    const rawSim = stringSimilarity(cleanedSpoken, cleanedTarget);
    const strippedSim = stringSimilarity(strippedSpoken, strippedTarget);
    const tokenSim = tokenSetSimilarity(cleanedSpoken, cleanedTarget);

    const currentScore = Math.max(rawSim, strippedSim, tokenSim);
    if (currentScore > maxScore) {
      maxScore = currentScore;
    }
  }

  // Round score to 2 decimal places
  const score = Math.round(maxScore * 100) / 100;
  const isMatch = score >= threshold;

  const feedbackMessage = isMatch
    ? `✅ Excellent! Great Job!`
    : `❌ Incorrect\nExpected Answer: ${primaryTarget}\nPlease try again.`;

  return {
    score,
    isMatch,
    targetAnswer: primaryTarget,
    cleanedSpoken: rawSpoken,
    feedbackMessage
  };
}

/**
 * Evaluates semantic intent of child's speech for open-ended conversation questions.
 * Handles checks for name, emotion, food, friends, favorites, location, etc.
 * Returns isMatch: false with polite message "That doesn't answer my question. Let's try again." if unrelated.
 */
export function evaluateConversationQuestion(
  question: string,
  transcript: string
): SemanticMatchResult {
  const cleaned = normalizeText(transcript, true);
  const rawCleaned = normalizeText(transcript, false);

  if (!cleaned || cleaned.length === 0) {
    return {
      score: 0,
      isMatch: false,
      targetAnswer: "Valid answer",
      cleanedSpoken: transcript,
      feedbackMessage: "That doesn't answer my question. Let's try again."
    };
  }

  const qLower = question.toLowerCase();

  // 1. "What is your name?" / "What's your name?"
  if (qLower.includes('name')) {
    // Unrelated indicators: foods, hobbies unrelated to name
    const unrelatedKeywords = ['apple', 'banana', 'pizza', 'car', 'toy', 'sleep', 'play', 'fruit', 'eat', 'dog', 'cat'];
    const hasUnrelated = unrelatedKeywords.some(kw => cleaned.includes(kw));

    // Name response patterns: "my name is X", "i am X", or single name word (not a food)
    const isNamePhrase = /name|i am|iam|call me|im\b/.test(rawCleaned);
    const words = rawCleaned.split(' ');
    const isShortName = words.length <= 3 && !hasUnrelated;

    if (!hasUnrelated && (isNamePhrase || isShortName)) {
      return {
        score: 0.95,
        isMatch: true,
        targetAnswer: "My name is...",
        cleanedSpoken: transcript,
        feedbackMessage: "✅ Great answer!"
      };
    } else {
      return {
        score: 0.20,
        isMatch: false,
        targetAnswer: "My name is [Your Name]",
        cleanedSpoken: transcript,
        feedbackMessage: "That doesn't answer my question. Let's try again."
      };
    }
  }

  // 2. "How are you today?" / "How are you feeling?"
  if (qLower.includes('how are you') || qLower.includes('feeling')) {
    const validStateKeywords = ['good', 'great', 'fine', 'happy', 'awesome', 'well', 'okay', 'ok', 'sad', 'tired', 'excited', 'nice'];
    const isState = validStateKeywords.some(kw => cleaned.includes(kw));

    if (isState) {
      return {
        score: 0.95,
        isMatch: true,
        targetAnswer: "I am feeling good",
        cleanedSpoken: transcript,
        feedbackMessage: "✅ Wonderful!"
      };
    } else {
      return {
        score: 0.30,
        isMatch: false,
        targetAnswer: "I am happy / fine",
        cleanedSpoken: transcript,
        feedbackMessage: "That doesn't answer my question. Let's try again."
      };
    }
  }

  // 3. "What did you eat today?" / "What is your favourite fruit?" / "What snack...?"
  if (qLower.includes('eat') || qLower.includes('fruit') || qLower.includes('snack') || qLower.includes('food')) {
    const foodKeywords = [
      'apple', 'banana', 'mango', 'orange', 'grapes', 'rice', 'bread', 'milk', 'pizza',
      'cereal', 'sandwich', 'fruit', 'food', 'cookie', 'cake', 'dosa', 'roti', 'idli',
      'pasta', 'soup', 'salad', 'berry', 'chocolate', 'snack', 'ate'
    ];
    const isFood = foodKeywords.some(kw => cleaned.includes(kw));

    if (isFood) {
      return {
        score: 0.95,
        isMatch: true,
        targetAnswer: "Food item",
        cleanedSpoken: transcript,
        feedbackMessage: "✅ Yummy answer!"
      };
    } else {
      return {
        score: 0.30,
        isMatch: false,
        targetAnswer: "A food or fruit name",
        cleanedSpoken: transcript,
        feedbackMessage: "That doesn't answer my question. Let's try again."
      };
    }
  }

  // 4. "Who is your best friend?" / "Who plays with you?" / "Who..."
  if (qLower.includes('who')) {
    const personKeywords = ['friend', 'mom', 'dad', 'mother', 'father', 'brother', 'sister', 'teacher', 'buddy', 'cousin', 'grandma', 'grandpa', 'my'];
    const isPerson = personKeywords.some(kw => cleaned.includes(kw)) || rawCleaned.split(' ').length <= 2;

    if (isPerson) {
      return {
        score: 0.90,
        isMatch: true,
        targetAnswer: "Friend or person's name",
        cleanedSpoken: transcript,
        feedbackMessage: "✅ Lovely!"
      };
    } else {
      return {
        score: 0.30,
        isMatch: false,
        targetAnswer: "A friend or family member",
        cleanedSpoken: transcript,
        feedbackMessage: "That doesn't answer my question. Let's try again."
      };
    }
  }

  // 5. "Where do you live?" / "Where..."
  if (qLower.includes('where')) {
    const placeKeywords = ['home', 'house', 'city', 'india', 'chennai', 'mumbai', 'delhi', 'bangalore', 'america', 'town', 'street', 'apartment', 'park', 'school'];
    const isPlace = placeKeywords.some(kw => cleaned.includes(kw)) || rawCleaned.split(' ').length <= 3;

    if (isPlace) {
      return {
        score: 0.90,
        isMatch: true,
        targetAnswer: "Place or city name",
        cleanedSpoken: transcript,
        feedbackMessage: "✅ Excellent!"
      };
    } else {
      return {
        score: 0.30,
        isMatch: false,
        targetAnswer: "A place or city",
        cleanedSpoken: transcript,
        feedbackMessage: "That doesn't answer my question. Let's try again."
      };
    }
  }

  // General fallback for other questions
  if (cleaned.length >= 2) {
    return {
      score: 0.85,
      isMatch: true,
      targetAnswer: "Answer to question",
      cleanedSpoken: transcript,
      feedbackMessage: "✅ Good response!"
    };
  }

  return {
    score: 0.20,
    isMatch: false,
    targetAnswer: "Clear response",
    cleanedSpoken: transcript,
    feedbackMessage: "That doesn't answer my question. Let's try again."
  };
}

