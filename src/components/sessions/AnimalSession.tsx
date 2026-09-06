import React, { useState } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { Volume2 } from 'lucide-react';
import { LiveSpeechValidator } from '../LiveSpeechValidator';
import { SemanticMatchResult } from '../../utils/semanticMatcher';

interface AnimalSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

const ANIMALS = [
  { name: 'Apple', synonyms: ['Apple', 'An apple'], sound: 'Crisp and juicy sweet apple fruit!', emoji: '🍎' },
  { name: 'Bear', synonyms: ['Bear', 'A bear', 'Brown bear'], sound: 'Roar! I am a cozy cuddly bear!', emoji: '🧸' },
  { name: 'Lion', synonyms: ['Lion', 'A lion'], sound: 'Roar! I am the king of the jungle!', emoji: '🦁' },
  { name: 'Elephant', synonyms: ['Elephant', 'An elephant'], sound: 'Trumpet sound! I am huge and gentle!', emoji: '🐘' },
  { name: 'Monkey', synonyms: ['Monkey', 'A monkey'], sound: 'Ooh ooh aah aah! Jumping tree to tree!', emoji: '🐒' }
];

export const AnimalSession: React.FC<AnimalSessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  const [index, setIndex] = useState(0);
  const [practiced, setPracticed] = useState<string[]>([]);
  const current = ANIMALS[index];

  const handleRoar = () => {
    soundFX.playPop();
    onTeddySpeak(`${current.name} says: ${current.sound}`);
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
    if (index + 1 < ANIMALS.length) {
      setIndex(index + 1);
    } else {
      soundFX.playSuccessFanfare();
      onSessionComplete(97, ANIMALS.map(a => a.name));
    }
  };

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-amber-100 flex flex-col items-center text-center space-y-3">
      <div className="inline-block px-3 py-1 bg-amber-100 text-amber-800 font-bold text-xs rounded-full">
        Animal {index + 1} of {ANIMALS.length} • Animal Kingdom Quiz
      </div>

      <div className="text-7xl my-1 animate-bounce-slow">
        {current.emoji}
      </div>

      <h3 className="text-2xl font-bold text-slate-800">What animal is this?</h3>
      <p className="text-xs font-semibold text-slate-500">Say the animal name aloud into the microphone!</p>

      <button
        onClick={handleRoar}
        className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500 text-white font-bold text-xs shadow-md hover:bg-amber-600 transition btn-bubble"
      >
        <Volume2 className="w-4 h-4 animate-pulse" />
        Hear Sound Cue 🔊
      </button>

      {/* Strict Speech Recognition & Validation */}
      <LiveSpeechValidator
        key={index}
        expectedAnswer={current.synonyms}
        onValidationComplete={handleValidationComplete}
        onTeddySpeak={onTeddySpeak}
      />

      <button
        onClick={handleNext}
        className="mt-2 px-6 py-2.5 rounded-xl bg-slate-800 text-white font-bold text-sm hover:bg-slate-700 transition"
      >
        {index + 1 === ANIMALS.length ? 'Finish Animal Quiz 🎉' : 'Next Animal →'}
      </button>
    </div>
  );
};
