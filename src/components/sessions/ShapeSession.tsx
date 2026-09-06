import React, { useState } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { LiveSpeechValidator } from '../LiveSpeechValidator';
import { SemanticMatchResult } from '../../utils/semanticMatcher';

interface ShapeSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

const SHAPES = [
  { name: 'Circle', synonyms: ['Circle', 'A circle', 'Round circle'], icon: '🔴', sides: '0 smooth round edges' },
  { name: 'Square', synonyms: ['Square', 'A square'], icon: '🟧', sides: '4 equal straight sides' },
  { name: 'Triangle', synonyms: ['Triangle', 'A triangle'], icon: '🔺', sides: '3 pointy corners' },
  { name: 'Star', synonyms: ['Star', 'A star', 'Shining star'], icon: '⭐', sides: '5 shining points' }
];

export const ShapeSession: React.FC<ShapeSessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  const [index, setIndex] = useState(0);
  const [practiced, setPracticed] = useState<string[]>([]);
  const current = SHAPES[index];

  const handleSpeak = () => {
    soundFX.playPop();
    onTeddySpeak(`${current.name} has ${current.sides}!`);
  };

  const handleValidationComplete = (result: SemanticMatchResult) => {
    if (result.isMatch) {
      if (!practiced.includes(current.name)) {
        setPracticed(prev => [...prev, current.name]);
      }
    }
  };

  const handleNext = () => {
    soundFX.playStarReward();
    if (index + 1 < SHAPES.length) {
      setIndex(index + 1);
    } else {
      soundFX.playSuccessFanfare();
      onSessionComplete(96, SHAPES.map(s => s.name));
    }
  };

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-blue-100 flex flex-col items-center text-center space-y-3">
      <div className="inline-block px-3 py-1 bg-blue-100 text-blue-800 font-bold text-xs rounded-full">
        Shape {index + 1} of {SHAPES.length} • Shape Explorer Quiz
      </div>

      <div className="text-7xl my-1 animate-bounce-slow" onClick={handleSpeak}>
        {current.icon}
      </div>

      <h3 className="text-2xl font-bold text-slate-800">What shape is this?</h3>
      <p className="text-xs font-semibold text-slate-500">{current.sides}</p>

      {/* Google Assistant Style Voice Recognition & Strict Validation */}
      <LiveSpeechValidator
        key={index}
        expectedAnswer={current.synonyms}
        onValidationComplete={handleValidationComplete}
        onTeddySpeak={onTeddySpeak}
      />

      <button
        onClick={handleNext}
        className="mt-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold text-sm shadow-md hover:scale-105 transition btn-bubble"
      >
        {index + 1 === SHAPES.length ? 'Complete Shape Quiz 🎉' : 'Next Shape →'}
      </button>
    </div>
  );
};
