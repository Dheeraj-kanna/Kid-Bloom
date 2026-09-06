import React, { useState } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { Volume2, Sparkles, RefreshCw, Layers } from 'lucide-react';
import { LiveSpeechValidator } from '../LiveSpeechValidator';
import { SemanticMatchResult } from '../../utils/semanticMatcher';

interface PronunciationSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

export interface WordItem {
  word: string;
  syllables: string;
  hint: string;
}

export const ALL_PRONUNCIATION_WORDS: WordItem[] = [
  // Set 1 (Words 1-5)
  { word: 'Apple', syllables: 'Ap • ple', hint: '🍎 Sweet crisp red fruit!' },
  { word: 'Elephant', syllables: 'El • e • phant', hint: '🐘 Big gentle animal with a long trunk!' },
  { word: 'Butterfly', syllables: 'But • ter • fly', hint: '🦋 Colorful insect with lovely wings!' },
  { word: 'Sunflower', syllables: 'Sun • flow • er', hint: '🌻 Bright yellow flower following the sun!' },
  { word: 'Rainbow', syllables: 'Rain • bow', hint: '🌈 Colorful arch in the sky after rain!' },

  // Set 2 (Words 6-10)
  { word: 'Pineapple', syllables: 'Pine • ap • ple', hint: '🍍 Sweet tropical fruit with a spiky crown!' },
  { word: 'Dinosaur', syllables: 'Di • no • saur', hint: '🦕 Ancient roaring giant creature!' },
  { word: 'Chocolate', syllables: 'Choc • o • late', hint: '🍫 Yummy sweet treat made from cocoa!' },
  { word: 'Watermelon', syllables: 'Wa • ter • mel • on', hint: '🍉 Juicy green and red summer fruit!' },
  { word: 'Telescope', syllables: 'Tel • e • scope', hint: '🔭 Magic tube to look at stars in space!' },

  // Set 3 (Words 11-15)
  { word: 'Umbrella', syllables: 'Um • brel • la', hint: '☔ Opens up to protect you from rain!' },
  { word: 'Helicopter', syllables: 'Hel • i • cop • ter', hint: '🚁 Flying machine with spinning blades above!' },
  { word: 'Caterpillar', syllables: 'Cat • er • pil • lar', hint: '🐛 Tiny crawling friend that turns into a butterfly!' },
  { word: 'Astronaut', syllables: 'As • tro • naut', hint: '👩‍🚀 Brave explorer traveling into outer space!' },
  { word: 'Flamingo', syllables: 'Fla • min • go', hint: '🦩 Tall pink bird standing on one leg!' },

  // Set 4 (Words 16-20)
  { word: 'Strawberry', syllables: 'Straw • ber • ry', hint: '🍓 Sweet red berry with tiny seeds outside!' },
  { word: 'Octopus', syllables: 'Oc • to • pus', hint: '🐙 Clever ocean creature with eight arms!' },
  { word: 'Kangaroo', syllables: 'Kan • ga • roo', hint: '🦘 Hopping animal with a pouch for baby!' },
  { word: 'Triangle', syllables: 'Tri • an • gle', hint: '📐 Shape with three sharp corners!' },
  { word: 'Adventure', syllables: 'Ad • ven • ture', hint: '🧭 Exciting journey full of new surprises!' },

  // Set 5 (Words 21-25)
  { word: 'Firefighter', syllables: 'Fire • fight • er', hint: '👨‍🚒 Hero who drives red trucks and puts out fires!' },
  { word: 'Library', syllables: 'Li • brar • y', hint: '📚 Quiet place filled with magical storybooks!' },
  { word: 'Submarine', syllables: 'Sub • ma • rine', hint: '🌊 Underwater ship exploring the deep blue sea!' },
  { word: 'Dragonfly', syllables: 'Drag • on • fly', hint: '🐉 Fast flying insect with shimmering wings!' },
  { word: 'Coconut', syllables: 'Co • co • nut', hint: '🥥 Hard tropical nut with sweet white milk!' },

  // Set 6 (Words 26-30)
  { word: 'Symphony', syllables: 'Sym • pho • ny', hint: '🎻 Beautiful music played by many instruments!' },
  { word: 'Hamburger', syllables: 'Ham • bur • ger', hint: '🍔 Tasty sandwich with a grilled patty inside!' },
  { word: 'Volcano', syllables: 'Vol • ca • no', hint: '🌋 Mountain that erupts with hot shiny lava!' },
  { word: 'Microphone', syllables: 'Mi • cro • phone', hint: '🎙️ Device that makes your voice loud and clear!' },
  { word: 'Penguin', syllables: 'Pen • guin', hint: '🐧 Cute bird in a tuxedo that loves to swim in ice!' },

  // Set 7 (Words 31-35)
  { word: 'Popcorn', syllables: 'Pop • corn', hint: '🍿 Crunchy white snack that pops in heat!' },
  { word: 'Chameleon', syllables: 'Cha • me • le • on', hint: '🦎 Lizard that changes colors to match its home!' },
  { word: 'Bicycle', syllables: 'Bi • cy • cle', hint: '🚲 Two-wheeled ride you pedal around!' },
  { word: 'Fireworks', syllables: 'Fire • works', hint: '🎆 Bright sparkling lights lighting up the night sky!' },
  { word: 'Blueberry', syllables: 'Blue • ber • ry', hint: '🫐 Small round sweet blue fruit!' },

  // Set 8 (Words 36-40)
  { word: 'Orchestra', syllables: 'Or • ches • tra', hint: '🎺 Group of musicians playing instruments together!' },
  { word: 'Sandcastle', syllables: 'Sand • cas • tle', hint: '🏰 Mini castle built with wet sand on the beach!' },
  { word: 'Marshmallow', syllables: 'Marsh • mal • low', hint: '🍡 Soft fluffy white sweet treat for campfires!' },
  { word: 'Aeroplane', syllables: 'Aer • o • plane', hint: '✈️ High-flying vehicle soaring through the clouds!' },
  { word: 'Moonlight', syllables: 'Moon • light', hint: '🌙 Soft gentle glow illuminating the night!' }
];

export const PronunciationSession: React.FC<PronunciationSessionProps> = ({
  onSessionComplete,
  onTeddySpeak
}) => {
  // Track active set index (0 to 7) from localStorage or default to 0
  const [currentSetIndex, setSetIndex] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('kidbloom_pronunciation_set_index');
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed < 8) {
          return parsed;
        }
      }
    } catch (e) {
      // fallback
    }
    return 0;
  });

  const [wordIndex, setWordIndex] = useState(0);
  const [lastResult, setLastResult] = useState<SemanticMatchResult | null>(null);
  const [practicedWords, setPracticedWords] = useState<string[]>([]);

  // Get current 5 words for the selected set (5 words per set out of 40 unique words)
  const currentSetWords = ALL_PRONUNCIATION_WORDS.slice(currentSetIndex * 5, currentSetIndex * 5 + 5);
  const current = currentSetWords[wordIndex];

  const handleSpeakSample = () => {
    onTeddySpeak(`Let's say ${current.word} together! ${current.syllables}`);
  };

  const handleValidationComplete = (result: SemanticMatchResult) => {
    setLastResult(result);
    if (result.isMatch) {
      if (!practicedWords.includes(current.word)) {
        setPracticedWords(prev => [...prev, current.word]);
      }
    }
  };

  const handleNext = () => {
    soundFX.playPop();
    if (wordIndex + 1 < currentSetWords.length) {
      setWordIndex(wordIndex + 1);
      setLastResult(null);
    } else {
      soundFX.playSuccessFanfare();
      // Auto-advance to the next unique set of 5 questions for subsequent sessions
      const nextSet = (currentSetIndex + 1) % 8;
      try {
        localStorage.setItem('kidbloom_pronunciation_set_index', nextSet.toString());
      } catch (e) {}

      onSessionComplete(95, practicedWords.length > 0 ? practicedWords : currentSetWords.map(w => w.word));
    }
  };

  const handleSelectSet = (newSetIdx: number) => {
    soundFX.playPop();
    setSetIndex(newSetIdx);
    setWordIndex(0);
    setLastResult(null);
    setPracticedWords([]);
    try {
      localStorage.setItem('kidbloom_pronunciation_set_index', newSetIdx.toString());
    } catch (e) {}
  };

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-emerald-100 flex flex-col items-center text-center space-y-4">
      {/* Session Set Header Info */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-full">
          <Layers className="w-3.5 h-3.5 text-emerald-600" />
          <span>Question Set {currentSetIndex + 1} of 8 (Words {currentSetIndex * 5 + 1}-{currentSetIndex * 5 + 5} of 40)</span>
        </div>

        <div className="inline-block px-3 py-1 bg-sky-100 text-sky-800 font-bold text-xs rounded-full">
          Word {wordIndex + 1} of 5 • Pronunciation Practice
        </div>
      </div>

      {/* Set Selector Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 py-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <button
            key={i}
            onClick={() => handleSelectSet(i)}
            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold transition ${
              currentSetIndex === i
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            title={`Switch to Question Set ${i + 1}`}
          >
            Set {i + 1}
          </button>
        ))}
      </div>

      <div className="text-4xl font-bold text-slate-800 tracking-wide">
        {current.word}
      </div>

      <div className="text-sm font-bold text-emerald-600 tracking-wider bg-emerald-50 px-4 py-1 rounded-full">
        Syllables: {current.syllables}
      </div>

      <p className="text-xs font-semibold text-slate-500 max-w-md">
        {current.hint}
      </p>

      <button
        onClick={handleSpeakSample}
        className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-100 text-amber-800 font-bold text-xs hover:bg-amber-200 transition shadow-sm"
      >
        <Volume2 className="w-4 h-4 text-amber-600" />
        Listen Teacher Sample Voice 🔊
      </button>

      {/* Google Voice Assistant Live Speech & Strict Answer Validator */}
      <LiveSpeechValidator
        key={`${currentSetIndex}-${wordIndex}`}
        expectedAnswer={current.word}
        onValidationComplete={handleValidationComplete}
        onTeddySpeak={onTeddySpeak}
      />

      <button
        onClick={handleNext}
        className="mt-2 px-6 py-2.5 rounded-xl bg-slate-800 text-white font-bold text-sm hover:bg-slate-700 transition"
      >
        {wordIndex + 1 === currentSetWords.length ? `Finish Set ${currentSetIndex + 1} Practice 🎉` : 'Next Word →'}
      </button>
    </div>
  );
};

