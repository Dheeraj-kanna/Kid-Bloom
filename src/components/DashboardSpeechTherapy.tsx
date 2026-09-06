import React, { useState, useEffect, useRef } from 'react';
import { ParentUser } from '../types';
import { soundFX } from '../utils/soundEffects';
import { speechHelper } from '../utils/speechSynth';
import { speechAnalyzer } from '../utils/speechAnalyzer';
import { evaluateConversationQuestion, SemanticMatchResult } from '../utils/semanticMatcher';
import { emotionAnalyzer, EmotionAnalysisResult, EMOTION_METADATA } from '../utils/emotionAnalyzer';
import { LiveSpeechValidator } from './LiveSpeechValidator';
import { MascotTeddy } from './MascotTeddy';
import { MascotMelon } from './MascotMelon';
import { MascotPanda } from './MascotPanda';
import { EmotionSession } from './sessions/EmotionSession';
import { 
  Volume2, Mic, CheckCircle2, Sparkles, Star, RefreshCw, 
  MessageSquare, Heart, Smile, Users, BookOpen, HelpCircle, 
  Play, ArrowRight, Video, Eye, Award, Camera, Activity, Check
} from 'lucide-react';

interface DashboardSpeechTherapyProps {
  user: ParentUser;
  onCompleteModule: (starsEarned: number, moduleId: string) => void;
  onTeddySpeak: (text: string) => void;
}

interface ModuleInfo {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  gradient: string;
  stars: number;
}

const MODULES: ModuleInfo[] = [
  {
    id: 'speech-sound',
    title: 'Speech Sound Adventure',
    subtitle: 'Mouth & Tongue Articulation',
    icon: '🗣️',
    gradient: 'from-pink-400 via-rose-400 to-amber-400',
    stars: 5
  },
  {
    id: 'conversation-buddy',
    title: 'Conversation Buddy',
    subtitle: '6-Question Voice Dialogue',
    icon: '💬',
    gradient: 'from-sky-400 via-indigo-400 to-purple-400',
    stars: 6
  },
  {
    id: 'behavior-challenge',
    title: 'Behavior Challenge',
    subtitle: '8 Manner & Routine Habits',
    icon: '🌟',
    gradient: 'from-emerald-400 via-teal-400 to-cyan-400',
    stars: 5
  },
  {
    id: 'emotion-mirror',
    title: 'Emotion Mirror Game 📷',
    subtitle: 'Webcam Expression & Camera Mirror',
    icon: '😊',
    gradient: 'from-rose-400 via-pink-400 to-purple-500',
    stars: 6
  },
  {
    id: 'guided-conversation',
    title: 'Guided Conversation Adventure',
    subtitle: 'Branching Dialogue Paths',
    icon: '🗺️',
    gradient: 'from-blue-400 via-indigo-400 to-violet-400',
    stars: 5
  },
  {
    id: 'magic-word-builder',
    title: 'Magic Word Builder',
    subtitle: 'Sentence Construction & Grammar',
    icon: '✨',
    gradient: 'from-yellow-400 via-amber-400 to-emerald-400',
    stars: 5
  },
  {
    id: 'cause-effect',
    title: 'Cause & Effect Explorer',
    subtitle: 'Reasoning & Outcome Scenarios',
    icon: '🧩',
    gradient: 'from-teal-400 via-cyan-400 to-blue-500',
    stars: 5
  }
];

const QUESTION_BANKS = [
  [
    "What is your name?",
    "How are you today?",
    "What did you eat today?",
    "Who is your best friend?",
    "What is your favourite fruit?",
    "Where do you live?"
  ],
  [
    "What is your favorite color?",
    "What animal do you like most?",
    "What game do you like to play?",
    "When do you go to sleep?",
    "What is your teacher's name?",
    "What season do you enjoy?"
  ],
  [
    "What toys do you love?",
    "What is your favorite cartoon?",
    "How do you help at home?",
    "What sound does a dog make?",
    "What is your favorite superhero?",
    "What do you like to draw?"
  ],
  [
    "What makes you feel happy?",
    "What is your favorite story?",
    "Where do you like to go on weekends?",
    "What song do you like to sing?",
    "Who plays with you at home?",
    "What is your favorite snack?"
  ]
];

const SPEECH_SOUND_LEVELS = [
  {
    level: 1,
    title: 'Level 1: Basic Phonics & Vowels',
    words: [
      { word: 'SUNSHINE', sound: 'S - UN - SH - INE', highlight: 'S / SH', tip: 'Keep your teeth slightly together for the S sound!' },
      { word: 'RABBIT', sound: 'R - AB - BIT', highlight: 'R', tip: 'Curl your tongue gently back for the R sound!' },
      { word: 'LION', sound: 'L - I - ON', highlight: 'L', tip: 'Touch the tip of your tongue behind your top teeth for L!' },
      { word: 'THUNDER', sound: 'TH - UN - DER', highlight: 'TH', tip: 'Place your tongue between your teeth for the TH sound!' }
    ]
  },
  {
    level: 2,
    title: 'Level 2: Consonant Blends & Digraphs',
    words: [
      { word: 'SHELTER', sound: 'SH - EL - TER', highlight: 'SH', tip: 'Round your lips softly for the SH sound!' },
      { word: 'CHOCOLATE', sound: 'CH - OC - O - LATE', highlight: 'CH', tip: 'Make a crisp ch-ch sound at the start!' },
      { word: 'THOUGHTFUL', sound: 'TH - OUGHT - FUL', highlight: 'TH', tip: 'Breathe out gently for the soft TH sound!' },
      { word: 'STARFISH', sound: 'ST - AR - FISH', highlight: 'ST / SH', tip: 'Blend S and T smoothly together!' }
    ]
  },
  {
    level: 3,
    title: 'Level 3: Multi-Syllable Adventure',
    words: [
      { word: 'MAGNIFICENT', sound: 'MAG - NIF - I - CENT', highlight: 'M / CENT', tip: 'Break down into 4 clear rhythmic syllables!' },
      { word: 'ENTHUSIASTIC', sound: 'EN - THU - SI - AS - TIC', highlight: 'TH / S', tip: 'Take a calm breath and pronounce each syllable!' },
      { word: 'BUTTERFLY', sound: 'BUT - TER - FLY', highlight: 'B / FLY', tip: 'Pop your lips lightly for the initial B sound!' },
      { word: 'DISCOVER', sound: 'DIS - COV - ER', highlight: 'S / V', tip: 'Vibrate your lips for the V sound!' }
    ]
  }
];

// 4 Distinct Sets for Guided Conversation Adventure (User Fix)
const GUIDED_CONVERSATION_SETS = [
  {
    set: 1,
    question: "Where would you like to explore today?",
    options: ["Forest Kingdom 🌲", "Space Galaxy 🚀", "Underwater Palace 🐬"]
  },
  {
    set: 2,
    question: "What magical companion will join your journey?",
    options: ["Friendly Dragon 🐉", "Flying Unicorn 🦄", "Wise Owl 🦉"]
  },
  {
    set: 3,
    question: "What tool will help you solve the mystery?",
    options: ["Magic Wand ✨", "Golden Compass 🧭", "Starlight Lantern 🏮"]
  },
  {
    set: 4,
    question: "How will you celebrate completing the quest?",
    options: ["Grand Feast 🍎", "Fireworks Display 🎆", "Victory Dance Party 💃"]
  }
];

// 4 Distinct Sets for Cause & Effect Explorer (User Fix)
const CAUSE_EFFECT_SETS = [
  {
    set: 1,
    cause: "Boy spills water on the floor 💧",
    question: "What happens next?",
    options: ["Wipe it up with a towel 🧼", "Ignore it and walk away 🚶", "Pour more water 🚰"],
    correctIndex: 0,
    explanation: "Wiping water with a towel cleans the floor safely!"
  },
  {
    set: 2,
    cause: "Girl shares her toys with friends 🎁",
    question: "What is the result?",
    options: ["Everyone plays happily together 😊", "Friends get upset 😢", "Toys break 💔"],
    correctIndex: 0,
    explanation: "Sharing toys brings joy and friendships!"
  },
  {
    set: 3,
    cause: "Plant is placed under sunshine and watered 🌻",
    question: "What happens?",
    options: ["It grows big and blooms bright 🌸", "It shrinks away 🥀", "Nothing changes 🪨"],
    correctIndex: 0,
    explanation: "Sunlight and water help plants bloom beautifully!"
  },
  {
    set: 4,
    cause: "Child presses the toy train button 🔘",
    question: "What occurs?",
    options: ["The toy train zooms along the track 🚂", "Lights turn off 💡", "The room gets cold ❄️"],
    correctIndex: 0,
    explanation: "Pressing the start button powers the toy train!"
  }
];

// 4 Distinct Sets for Magic Word Builder (User Fix)
const MAGIC_WORD_SETS = [
  {
    set: 1,
    targetSentence: "The happy puppy plays with the ball",
    words: ["The", "happy", "puppy", "plays", "with", "the", "ball"]
  },
  {
    set: 2,
    targetSentence: "A bright sun shines in the sky",
    words: ["A", "bright", "sun", "shines", "in", "the", "sky"]
  },
  {
    set: 3,
    targetSentence: "We love to sing and dance together",
    words: ["We", "love", "to", "sing", "and", "dance", "together"]
  },
  {
    set: 4,
    targetSentence: "The kind elephant helps little friends",
    words: ["The", "kind", "elephant", "helps", "little", "friends"]
  }
];

// 4 Distinct Sets for Behavior Challenge (User Fix)
const BEHAVIOR_SETS = [
  {
    set: 1,
    title: "Question Set 1 of 4: Manners & Courtesy",
    tasks: [
      { id: 'b1', title: 'Say Thank You', icon: '🙏' },
      { id: 'b2', title: 'Wait Your Turn', icon: '⌛' }
    ]
  },
  {
    set: 2,
    title: "Question Set 2 of 4: Home Routines",
    tasks: [
      { id: 'b3', title: 'Clean Your Toys', icon: '🧸' },
      { id: 'b4', title: 'Brush Teeth', icon: '🪥' }
    ]
  },
  {
    set: 3,
    title: "Question Set 3 of 4: Kindness & Respect",
    tasks: [
      { id: 'b5', title: 'Share Toys', icon: '🎁' },
      { id: 'b6', title: 'Respect Elders', icon: '👵' }
    ]
  },
  {
    set: 4,
    title: "Question Set 4 of 4: Good Habits",
    tasks: [
      { id: 'b7', title: 'Wash Hands', icon: '🧼' },
      { id: 'b8', title: 'Say Sorry', icon: '🤝' }
    ]
  }
];

export const DashboardSpeechTherapy: React.FC<DashboardSpeechTherapyProps> = ({
  user,
  onCompleteModule,
  onTeddySpeak
}) => {
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);

  // 4-Set Question Completion Algorithm: 1, 2, 3, 4
  const [questionSet, setQuestionSet] = useState<number>(1);
  const [bankIndex, setBankIndex] = useState<number>(0);
  const [completedModules, setCompletedModules] = useState<Record<string, boolean>>({});

  // Interactive AI & Camera State
  const [isAISpeaking, setIsAISpeaking] = useState<boolean>(false);
  const [teddySpeechText, setTeddySpeechText] = useState<string>(`Welcome ${user.child.name}! Let's start our interactive voice therapy session!`);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<any>(null);

  const [emotionState, setEmotionState] = useState<EmotionAnalysisResult>({
    emotion: 'Happy',
    emoji: '😊',
    confidence: 0.95,
    faceDetected: true,
    attentionScore: 95,
    message: 'Child is cheerful and participating!',
    displayText: '😊 Happy',
    badgeClass: EMOTION_METADATA.Happy.badgeClass,
    teacherResponse: EMOTION_METADATA.Happy.teacherResponse
  });

  // Module 1: Multi-Level Speech Sound State
  const [soundLevelIdx, setSoundLevelIdx] = useState(0);
  const [soundWordIdx, setSoundWordIdx] = useState(0);

  // Module 2: Conversation Buddy State
  const [convStep, setConvStep] = useState(0);
  const currentBank = QUESTION_BANKS[bankIndex % QUESTION_BANKS.length];

  // Module 7: Magic Word Builder Built Sentence State
  const [builtSentence, setBuiltSentence] = useState<string[]>([]);
  const [behaviorDoneState, setBehaviorDoneState] = useState<Record<string, boolean>>({});

  // Setup Real-time Webcam & Emotion Tracking
  useEffect(() => {
    let isActive = true;

    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, frameRate: 15 },
          audio: false
        });
        if (!isActive) return;
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      } catch (err) {}
    }

    if (activeModuleId) {
      setupCamera();

      intervalRef.current = setInterval(() => {
        if (videoRef.current) {
          const result = emotionAnalyzer.analyzeFrame(videoRef.current);
          setEmotionState(result);
        }
      }, 1500);
    }

    return () => {
      isActive = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [activeModuleId]);

  const speakWithVoiceAnimation = (text: string): Promise<void> => {
    return new Promise((resolve) => {
      setTeddySpeechText(text);
      setIsAISpeaking(true);
      onTeddySpeak(text);
      speechHelper.speak(text, (speaking) => {
        setIsAISpeaking(speaking);
        if (!speaking) resolve();
      }, user.language);
    });
  };

  const handleLaunchModule = (modId: string) => {
    soundFX.playPop();
    setActiveModuleId(modId);
    setQuestionSet(1);
    setConvStep(0);
    setSoundWordIdx(0);
    setBuiltSentence([]);
    setBehaviorDoneState({});
    setBankIndex(prev => (prev + 1) % QUESTION_BANKS.length);

    const mod = MODULES.find(m => m.id === modId);
    speakWithVoiceAnimation(`Welcome to ${mod?.title}! Starting Question Set 1 of 4.`);
  };

  const currentLevelData = SPEECH_SOUND_LEVELS[soundLevelIdx];
  const currentTargetWordObj = currentLevelData.words[soundWordIdx % currentLevelData.words.length];
  const currentQuestionText = currentBank[convStep % currentBank.length];

  const handleCompleteActiveModule = () => {
    if (!activeModuleId) return;
    soundFX.playSuccessFanfare();
    setQuestionSet(4);
    setCompletedModules(prev => ({ ...prev, [activeModuleId]: true }));
    
    const mod = MODULES.find(m => m.id === activeModuleId);
    if (mod) {
      onCompleteModule(mod.stars, mod.id);
    }
  };

  const advanceToNextSetOrComplete = () => {
    soundFX.playStarReward();
    if (questionSet < 4) {
      const nextSet = questionSet + 1;
      setQuestionSet(nextSet);
      setBuiltSentence([]);
      
      // Update AI narration for new unique set
      if (activeModuleId === 'guided-conversation') {
        const nextQ = GUIDED_CONVERSATION_SETS[nextSet - 1].question;
        speakWithVoiceAnimation(`Great choice! Question Set ${nextSet} of 4: "${nextQ}"`);
      } else if (activeModuleId === 'cause-effect') {
        const nextScen = CAUSE_EFFECT_SETS[nextSet - 1];
        speakWithVoiceAnimation(`Awesome! Question Set ${nextSet} of 4: ${nextScen.cause} ${nextScen.question}`);
      } else if (activeModuleId === 'magic-word-builder') {
        speakWithVoiceAnimation(`Wonderful! Question Set ${nextSet} of 4: Tap words to build the new sentence!`);
      } else {
        speakWithVoiceAnimation(`Excellent! Moving to Question Set ${nextSet} of 4!`);
      }
    } else {
      handleCompleteActiveModule();
    }
  };

  // Validation Complete Handler for LiveSpeechValidator
  const handleLiveSpeechComplete = (result: SemanticMatchResult) => {
    const transcript = result.cleanedSpoken || '';

    if (activeModuleId === 'conversation-buddy') {
      const evalResult = evaluateConversationQuestion(currentQuestionText, transcript);

      if (!evalResult.isMatch) {
        soundFX.playPop();
        speakWithVoiceAnimation("That doesn't answer my question. Let's try again.");
        return;
      }

      const cleanAns = transcript.trim();
      let naturalResponse = `Awesome ${user.child.name}! "${cleanAns}" is a fantastic answer!`;
      if (currentQuestionText.toLowerCase().includes('name')) {
        naturalResponse = `Nice to meet you, ${cleanAns}! That is a wonderful name!`;
      } else if (currentQuestionText.toLowerCase().includes('fruit') || currentQuestionText.toLowerCase().includes('eat')) {
        naturalResponse = `Mmm, ${cleanAns} is so delicious and healthy!`;
      } else if (currentQuestionText.toLowerCase().includes('friend') || currentQuestionText.toLowerCase().includes('who')) {
        naturalResponse = `${cleanAns} sounds like an awesome best friend!`;
      } else if (currentQuestionText.toLowerCase().includes('color')) {
        naturalResponse = `${cleanAns} is a beautiful color!`;
      }

      speakWithVoiceAnimation(naturalResponse).then(() => {
        if (questionSet < 4) {
          setQuestionSet(prev => prev + 1);
          setConvStep(prev => prev + 1);
        } else {
          handleCompleteActiveModule();
        }
      });
      return;
    }

    if (activeModuleId === 'speech-sound') {
      const report = speechAnalyzer.analyzeSpeech(transcript, currentTargetWordObj.word);

      if (report.pronunciationScore >= 75) {
        soundFX.playStarReward();
        speakWithVoiceAnimation(`Brilliant speech! You pronounced ${currentTargetWordObj.word} perfectly!`).then(() => {
          if (questionSet < 4) {
            setQuestionSet(prev => prev + 1);
            setSoundWordIdx(prev => prev + 1);
          } else {
            handleCompleteActiveModule();
          }
        });
      } else {
        soundFX.playPop();
        speakWithVoiceAnimation(`Good try! ${currentTargetWordObj.tip} Let's practice once more!`);
      }
      return;
    }

    if (result.isMatch) {
      soundFX.playStarReward();
      const enc = speechHelper.getRandomEncouragement();
      speakWithVoiceAnimation(`${enc} ${transcript}!`).then(() => {
        advanceToNextSetOrComplete();
      });
    }
  };

  const progressPercent = questionSet * 25;
  const currentGuidedSet = GUIDED_CONVERSATION_SETS[Math.min(questionSet - 1, 3)];
  const currentCauseSet = CAUSE_EFFECT_SETS[Math.min(questionSet - 1, 3)];
  const currentMagicSet = MAGIC_WORD_SETS[Math.min(questionSet - 1, 3)];
  const currentBehaviorSet = BEHAVIOR_SETS[Math.min(questionSet - 1, 3)];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 select-none relative z-10 pb-24">
      
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-white/90 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-100 border border-sky-300 text-sky-900 font-bold text-xs">
            <Sparkles className="w-4 h-4 text-sky-600 fill-sky-400" />
            <span>Dashboard 2 • Advanced Speech & Communication</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight mt-2">
            Speech & Communication Hub 🗣️
          </h1>
          <p className="text-sm font-semibold text-slate-600 max-w-2xl mt-1">
            Every module features 4 UNIQUE question sets (Set 1 ➔ Set 2 ➔ Set 3 ➔ Set 4) with dynamic targets & choices.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white/80 p-4 rounded-3xl border-2 border-white shadow-md">
          <Award className="w-12 h-12 text-amber-500 animate-bounce" />
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase block">Completed Advanced</span>
            <span className="text-2xl font-extrabold text-slate-800">
              {Object.keys(completedModules).length} / 7 Modules
            </span>
          </div>
        </div>
      </div>

      {/* Grid of Advanced Therapy Modules */}
      {!activeModuleId ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-5">
          {MODULES.map((mod) => {
            const isDone = completedModules[mod.id];
            return (
              <div
                key={mod.id}
                onClick={() => handleLaunchModule(mod.id)}
                className={`p-5 rounded-3xl bg-gradient-to-br ${mod.gradient} text-white shadow-xl transition transform cursor-pointer flex flex-col justify-between h-52 border-4 ${
                  isDone ? 'border-emerald-300 scale-[1.02]' : 'border-transparent hover:scale-[1.03]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-4xl p-2.5 bg-white/20 backdrop-blur rounded-2xl">{mod.icon}</span>
                    {isDone ? (
                      <span className="px-3 py-1 bg-emerald-500 text-white rounded-full text-xs font-extrabold flex items-center gap-1 shadow-md">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 100% Done ✅
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-white/30 rounded-full text-xs font-extrabold shadow-xs">
                        +{mod.stars} Stars
                      </span>
                    )}
                  </div>

                  <h3 className="font-extrabold text-white text-lg leading-snug drop-shadow-xs">
                    {mod.title}
                  </h3>
                  <p className="text-xs font-medium text-white/90 mt-1 line-clamp-2">
                    {mod.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/20 mt-2">
                  <span className="text-xs font-bold text-white/90">4 Distinct Question Sets</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLaunchModule(mod.id);
                    }}
                    className="px-4 py-1.5 rounded-xl bg-white text-slate-900 font-extrabold text-xs shadow-md hover:bg-amber-300 transition flex items-center gap-1 btn-bubble"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-900" />
                    Start
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Active Session View */
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-white relative space-y-6">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b pb-4 border-slate-200">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-600">Advanced AI Therapy Module</span>
              <h2 className="text-2xl font-extrabold text-slate-800">
                {MODULES.find(m => m.id === activeModuleId)?.title}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold border border-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Question Set {questionSet}/4 ({progressPercent}%) {progressPercent === 100 ? '✅' : ''}</span>
              </div>

              <button
                onClick={() => {
                  speechHelper.stop();
                  setActiveModuleId(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                ← Back to Dashboard 2
              </button>
            </div>
          </div>

          {/* AI Teddy Teacher Banner */}
          <div className="bg-gradient-to-r from-amber-50 to-pink-50 rounded-3xl p-5 border-2 border-amber-200/70 shadow-sm flex items-center gap-4">
            <MascotTeddy isDancing={isAISpeaking} size={70} />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold tracking-wider uppercase text-amber-800 flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5 text-amber-600" /> AI Teddy Teacher
                </span>
                <button
                  onClick={() => speakWithVoiceAnimation(teddySpeechText)}
                  className="text-xs font-bold text-amber-800 bg-white/90 hover:bg-white px-3 py-1 rounded-xl border border-amber-300 shadow-xs flex items-center gap-1 transition"
                >
                  <Volume2 className="w-3.5 h-3.5 text-amber-600" /> Listen Teacher Sample Voice 🔊
                </button>
              </div>

              <p className="text-base font-extrabold text-slate-800 mt-1">
                "{teddySpeechText}"
              </p>
            </div>
          </div>

          {/* Interactive Grid: Webcam Mirror + Module Specific Content */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Real-Time Webcam Mirror */}
            <div className="md:col-span-4 flex flex-col gap-3">
              <div className="relative bg-slate-900 rounded-3xl overflow-hidden shadow-xl border-4 border-white h-52 flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100"
                />
                
                <div className="absolute top-3 left-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold shadow-md flex items-center gap-1 ${emotionState.badgeClass}`}>
                    <span>{emotionState.emoji}</span>
                    <span>{emotionState.emotion}</span>
                  </span>
                </div>

                <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur text-white px-2.5 py-1 rounded-full text-[10px] font-bold border border-slate-700 flex items-center gap-1">
                  <Activity className="w-3 h-3 text-emerald-400" />
                  <span>Attention: {emotionState.attentionScore}%</span>
                </div>
              </div>

              <div className="p-3 bg-pastel-yellow/80 rounded-2xl border border-amber-200/80 text-xs font-medium text-amber-950 flex items-start gap-2 shadow-xs">
                <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold block text-slate-900">AI Observation:</span>
                  <span>{emotionState.message}</span>
                </div>
              </div>
            </div>

            {/* Question Set Specific Content */}
            <div className="md:col-span-8 space-y-4 flex flex-col items-center">
              
              {/* Question Card Header */}
              <div className="w-full p-5 bg-sky-50 rounded-3xl border-2 border-sky-200 text-center shadow-xs">
                <span className="text-xs font-extrabold text-sky-700 uppercase tracking-wider block mb-1">
                  Question Set {questionSet} of 4
                </span>

                {/* 1. Speech Sound Adventure */}
                {activeModuleId === 'speech-sound' && (
                  <div className="space-y-2">
                    <div className="flex justify-center gap-2 mb-2">
                      {SPEECH_SOUND_LEVELS.map((lvl, idx) => (
                        <button
                          key={lvl.level}
                          onClick={() => {
                            soundFX.playPop();
                            setSoundLevelIdx(idx);
                            setSoundWordIdx(0);
                          }}
                          className={`px-3 py-1 rounded-xl text-[11px] font-extrabold transition ${
                            soundLevelIdx === idx ? 'bg-pink-600 text-white shadow-xs' : 'bg-white text-slate-700'
                          }`}
                        >
                          {lvl.title}
                        </button>
                      ))}
                    </div>
                    <div className="text-4xl font-extrabold text-slate-800 tracking-wider">
                      {currentTargetWordObj.word}
                    </div>
                    <div className="text-sm font-bold text-pink-600">
                      Syllables: <span className="bg-white px-3 py-0.5 rounded-lg border">{currentTargetWordObj.sound}</span>
                    </div>
                  </div>
                )}

                {/* 2. Conversation Buddy */}
                {activeModuleId === 'conversation-buddy' && (
                  <div className="text-2xl font-extrabold text-slate-800 py-2">
                    "{currentQuestionText}"
                  </div>
                )}

                {/* 3. GUIDED CONVERSATION ADVENTURE (Fix: 4 Unique Question Sets) */}
                {activeModuleId === 'guided-conversation' && (
                  <div className="space-y-4 py-2">
                    <div className="text-2xl font-extrabold text-slate-800">
                      "{currentGuidedSet.question}"
                    </div>

                    <div className="flex flex-col gap-3 max-w-md mx-auto">
                      {currentGuidedSet.options.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => {
                            speakWithVoiceAnimation(`Awesome choice! You selected "${opt}".`).then(() => {
                              advanceToNextSetOrComplete();
                            });
                          }}
                          className="py-3.5 px-6 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-extrabold text-sm shadow-md hover:scale-105 transition btn-bubble"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. CAUSE & EFFECT EXPLORER (Fix: 4 Unique Question Sets) */}
                {activeModuleId === 'cause-effect' && (
                  <div className="space-y-3 py-2">
                    <div className="text-lg font-bold text-teal-800 bg-teal-100/80 px-4 py-1.5 rounded-2xl inline-block border border-teal-300">
                      Scenario: {currentCauseSet.cause}
                    </div>
                    <div className="text-2xl font-extrabold text-slate-800">
                      "{currentCauseSet.question}"
                    </div>

                    <div className="flex flex-col gap-3 max-w-md mx-auto pt-2">
                      {currentCauseSet.options.map((opt, i) => (
                        <button
                          key={opt}
                          onClick={() => {
                            if (i === currentCauseSet.correctIndex) {
                              speakWithVoiceAnimation(`Correct! ${currentCauseSet.explanation}`).then(() => {
                                advanceToNextSetOrComplete();
                              });
                            } else {
                              soundFX.playPop();
                              speakWithVoiceAnimation("Let's think carefully! Try selecting the safest action!");
                            }
                          }}
                          className="py-3.5 px-6 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 text-white font-extrabold text-sm shadow-md hover:scale-105 transition btn-bubble"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. MAGIC WORD BUILDER (Fix: 4 Unique Question Sets) */}
                {activeModuleId === 'magic-word-builder' && (
                  <div className="space-y-4 py-2">
                    <span className="text-xs font-bold text-amber-800 block">
                      Target Sentence: "{currentMagicSet.targetSentence}"
                    </span>

                    <div className="min-h-[50px] p-3 bg-white rounded-2xl border border-amber-300 flex flex-wrap items-center justify-center gap-2">
                      {builtSentence.length === 0 ? (
                        <span className="text-slate-400 text-sm font-semibold">Tap word cards below to build the sentence...</span>
                      ) : (
                        builtSentence.map((w, i) => (
                          <span key={i} className="px-3 py-1 bg-amber-100 text-amber-900 rounded-xl font-extrabold text-sm border border-amber-300">
                            {w}
                          </span>
                        ))
                      )}
                    </div>

                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      {currentMagicSet.words.map((w, idx) => (
                        <button
                          key={`${w}-${idx}`}
                          onClick={() => {
                            soundFX.playPop();
                            const updated = [...builtSentence, w];
                            setBuiltSentence(updated);

                            if (updated.join(' ') === currentMagicSet.targetSentence) {
                              speakWithVoiceAnimation(`Brilliant! You built: "${currentMagicSet.targetSentence}"!`).then(() => {
                                advanceToNextSetOrComplete();
                              });
                            }
                          }}
                          className="px-4 py-2 bg-white hover:bg-amber-100 border-2 border-amber-300 rounded-xl font-bold text-slate-800 text-sm shadow-xs transition"
                        >
                          {w}
                        </button>
                      ))}
                    </div>

                    {builtSentence.length > 0 && (
                      <button
                        onClick={() => setBuiltSentence([])}
                        className="text-xs font-bold text-rose-600 underline mt-1"
                      >
                        Reset Words 🔄
                      </button>
                    )}
                  </div>
                )}

                {/* 6. BEHAVIOR CHALLENGE (Fix: 4 Unique Question Sets) */}
                {activeModuleId === 'behavior-challenge' && (
                  <div className="space-y-3 py-2">
                    <h3 className="text-xl font-extrabold text-slate-800">
                      {currentBehaviorSet.title}
                    </h3>
                    <div className="grid grid-cols-2 gap-4 max-w-md mx-auto pt-2">
                      {currentBehaviorSet.tasks.map((task) => {
                        const isDone = behaviorDoneState[task.id];
                        return (
                          <div
                            key={task.id}
                            onClick={() => {
                              soundFX.playStarReward();
                              const updated = { ...behaviorDoneState, [task.id]: true };
                              setBehaviorDoneState(updated);

                              // Check if all tasks in set are complete
                              const allSetDone = currentBehaviorSet.tasks.every(t => updated[t.id]);
                              if (allSetDone) {
                                speakWithVoiceAnimation(`Super job completing ${task.title}!`).then(() => {
                                  advanceToNextSetOrComplete();
                                });
                              }
                            }}
                            className={`p-4 rounded-2xl border-2 text-center cursor-pointer transition ${
                              isDone ? 'bg-emerald-100 border-emerald-400 text-emerald-900 scale-105' : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                            }`}
                          >
                            <span className="text-4xl block mb-2">{task.icon}</span>
                            <span className="font-extrabold text-sm block">{task.title}</span>
                            {isDone && <Check className="w-5 h-5 text-emerald-600 mx-auto mt-1" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Module 5: Emotion Mirror Game */}
              {activeModuleId === 'emotion-mirror' ? (
                <EmotionSession
                  onSessionComplete={() => handleCompleteActiveModule()}
                  onTeddySpeak={speakWithVoiceAnimation}
                />
              ) : (
                /* LIVE ASSISTANT TRANSCRIPTION & Speech Validator Box for microphone input */
                activeModuleId !== 'guided-conversation' && activeModuleId !== 'cause-effect' && activeModuleId !== 'magic-word-builder' && activeModuleId !== 'behavior-challenge' && (
                  <LiveSpeechValidator
                    key={`${activeModuleId}-${questionSet}-${convStep}-${soundWordIdx}`}
                    expectedAnswer={
                      activeModuleId === 'speech-sound'
                        ? currentTargetWordObj.word
                        : activeModuleId === 'conversation-buddy'
                        ? ['Yes', 'No', 'Good', 'Happy', 'Fun', 'Fruit', 'Name', 'Friend', 'Color', 'Apple', 'Sam', 'Rahul', 'Play', 'Dog', 'Cat', 'Park', 'Home', currentQuestionText]
                        : 'Good effort'
                    }
                    onValidationComplete={handleLiveSpeechComplete}
                    onTeddySpeak={speakWithVoiceAnimation}
                    autoStart={false}
                  />
                )
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
};
