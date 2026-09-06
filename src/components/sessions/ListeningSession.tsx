import React, { useState } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { Volume2, CheckCircle2, XCircle } from 'lucide-react';
import { LiveSpeechValidator } from '../LiveSpeechValidator';
import { SemanticMatchResult } from '../../utils/semanticMatcher';

interface ListeningSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

const QUESTIONS = [
  {
    prompt: 'Listen closely! Which item makes a sweet buzzing sound and makes honey?',
    expectedAnswer: ['Honey Bee', 'Bee', 'A Bee'],
    options: [
      { text: 'Honey Bee', emoji: '🐝', isCorrect: true },
      { text: 'Puppy', emoji: '🐶', isCorrect: false },
      { text: 'Car', emoji: '🚗', isCorrect: false }
    ]
  },
  {
    prompt: 'Listen closely! Which animal loves to swim in icy water and wear a cute tuxedo pattern?',
    expectedAnswer: ['Penguin', 'A Penguin'],
    options: [
      { text: 'Penguin', emoji: '🐧', isCorrect: true },
      { text: 'Rooster', emoji: '🐓', isCorrect: false },
      { text: 'Panda', emoji: '🐼', isCorrect: false }
    ]
  }
];

export const ListeningSession: React.FC<ListeningSessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const current = QUESTIONS[qIndex];

  const handlePlaySound = () => {
    soundFX.playPop();
    onTeddySpeak(current.prompt);
  };

  const handleSelect = (idx: number, isCorrect: boolean) => {
    setSelected(idx);
    if (isCorrect) {
      soundFX.playStarReward();
      onTeddySpeak('✅ Excellent! Wonderful listening! That is the correct answer!');
    } else {
      soundFX.playPop();
      onTeddySpeak(`❌ That's not correct. Expected Answer: ${current.expectedAnswer[0]}. Let's try again!`);
    }
  };

  const handleValidationComplete = (result: SemanticMatchResult) => {
    if (result.isMatch) {
      const correctIdx = current.options.findIndex(o => o.isCorrect);
      if (correctIdx !== -1) setSelected(correctIdx);
    }
  };

  const handleNext = () => {
    if (qIndex + 1 < QUESTIONS.length) {
      setQIndex(qIndex + 1);
      setSelected(null);
    } else {
      soundFX.playSuccessFanfare();
      onSessionComplete(92, ['Listening Comprehension', 'Sound Recognition']);
    }
  };

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-sky-100 flex flex-col items-center text-center space-y-3">
      <div className="inline-block px-3 py-1 bg-sky-100 text-sky-800 font-bold text-xs rounded-full">
        Listening Activity {qIndex + 1} of {QUESTIONS.length}
      </div>

      <button
        onClick={handlePlaySound}
        className="flex items-center gap-2 px-5 py-2 rounded-2xl bg-sky-500 text-white font-bold text-sm shadow-md hover:bg-sky-600 transition btn-bubble"
      >
        <Volume2 className="w-5 h-5 animate-pulse" />
        Play Listening Cue 🔊
      </button>

      <p className="text-xs font-semibold text-slate-600 max-w-md">
        "{current.prompt}"
      </p>

      {/* Grid options */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full my-2">
        {current.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => handleSelect(i, opt.isCorrect)}
            className={`p-3 rounded-2xl border-2 transition flex flex-col items-center justify-center gap-1.5 ${
              selected === i
                ? opt.isCorrect
                  ? 'bg-emerald-100 border-emerald-500 scale-105'
                  : 'bg-rose-100 border-rose-400'
                : 'bg-white border-slate-200 hover:border-sky-300'
            }`}
          >
            <span className="text-3xl">{opt.emoji}</span>
            <span className="font-bold text-slate-800 text-xs">{opt.text}</span>
            {selected === i && (
              opt.isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-500" />
            )}
          </button>
        ))}
      </div>

      {/* Voice Assistant Speech Validation Option */}
      <LiveSpeechValidator
        key={qIndex}
        expectedAnswer={current.expectedAnswer}
        onValidationComplete={handleValidationComplete}
        onTeddySpeak={onTeddySpeak}
      />

      {selected !== null && (
        <button
          onClick={handleNext}
          className="mt-2 px-6 py-2.5 rounded-xl bg-slate-800 text-white font-bold text-sm hover:bg-slate-700 transition"
        >
          {qIndex + 1 === QUESTIONS.length ? 'Complete Session 🎉' : 'Next Question →'}
        </button>
      )}
    </div>
  );
};
