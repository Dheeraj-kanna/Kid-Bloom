import React, { useState } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { Eye, CheckCircle2 } from 'lucide-react';
import { LiveSpeechValidator } from '../LiveSpeechValidator';
import { SemanticMatchResult } from '../../utils/semanticMatcher';

interface ObjectSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

const OBJECTS = [
  { item: 'Spoon', synonyms: ['Spoon', 'A spoon', 'Kitchen spoon'], emoji: '🥄', prompt: 'Hold up a spoon or say "Spoon" into the microphone!' },
  { item: 'Teddy Bear', synonyms: ['Teddy Bear', 'Teddy', 'Bear', 'Plushie', 'Toy'], emoji: '🧸', prompt: 'Show your favorite teddy or say "Teddy Bear"!' },
  { item: 'Book', synonyms: ['Book', 'Storybook', 'A book', 'Notebook'], emoji: '📚', prompt: 'Show a storybook or say "Book"!' }
];

export const ObjectSession: React.FC<ObjectSessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  const [index, setIndex] = useState(0);
  const [detected, setDetected] = useState(false);
  const current = OBJECTS[index];

  const handleDetect = () => {
    soundFX.playStarReward();
    setDetected(true);
    onTeddySpeak(`Wow! AI Teddy sees and hears the ${current.item}! Incredible job!`);
  };

  const handleValidationComplete = (result: SemanticMatchResult) => {
    if (result.isMatch) {
      setDetected(true);
    }
  };

  const handleNext = () => {
    if (index + 1 < OBJECTS.length) {
      setIndex(index + 1);
      setDetected(false);
    } else {
      soundFX.playSuccessFanfare();
      onSessionComplete(95, OBJECTS.map(o => o.item));
    }
  };

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-teal-100 flex flex-col items-center text-center space-y-3">
      <div className="inline-block px-3 py-1 bg-teal-100 text-teal-800 font-bold text-xs rounded-full">
        Task {index + 1} of {OBJECTS.length} • Object Recognition
      </div>

      <div className="text-7xl my-1 animate-bounce-slow">{current.emoji}</div>
      <h3 className="text-2xl font-bold text-slate-800">Identify: {current.item}</h3>
      <p className="text-xs font-semibold text-slate-600 max-w-md">"{current.prompt}"</p>

      {/* Voice & Camera Scanner Options */}
      <LiveSpeechValidator
        key={index}
        expectedAnswer={current.synonyms}
        onValidationComplete={handleValidationComplete}
        onTeddySpeak={onTeddySpeak}
      />

      {detected && (
        <div className="mt-2 flex flex-col items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">
            <CheckCircle2 className="w-4 h-4" />
            AI Verified: {current.item} Recognized!
          </div>
        </div>
      )}

      <button
        onClick={handleNext}
        className="mt-2 px-6 py-2.5 rounded-xl bg-slate-800 text-white font-bold text-sm hover:bg-slate-700 transition"
      >
        {index + 1 === OBJECTS.length ? 'Finish Object Quest 🎉' : 'Next Object →'}
      </button>
    </div>
  );
};
