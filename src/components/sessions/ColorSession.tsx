import React, { useState } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { LiveSpeechValidator } from '../LiveSpeechValidator';
import { SemanticMatchResult } from '../../utils/semanticMatcher';

interface ColorSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

const BALLOONS = [
  { id: 1, color: 'Red', hex: '#FF5252', popped: false },
  { id: 2, color: 'Blue', hex: '#03A9F4', popped: false },
  { id: 3, color: 'Yellow', hex: '#FFC107', popped: false },
  { id: 4, color: 'Green', hex: '#4CAF50', popped: false },
  { id: 5, color: 'Purple', hex: '#9C27B0', popped: false }
];

export const ColorSession: React.FC<ColorSessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  const [list, setList] = useState(BALLOONS);
  const [targetColorIndex, setTargetColorIndex] = useState(2); // Yellow

  const targetBalloon = list[targetColorIndex] || list[0];

  const handlePop = (id: number, color: string) => {
    soundFX.playPop();
    setList(prev => prev.map(b => b.id === id ? { ...b, popped: true } : b));
    if (color.toLowerCase() === targetBalloon.color.toLowerCase()) {
      soundFX.playStarReward();
      onTeddySpeak(`✅ Excellent! You popped the ${color} balloon! Perfect!`);
    } else {
      onTeddySpeak(`That is the ${color} balloon! Great try!`);
    }
  };

  const handleValidationComplete = (result: SemanticMatchResult) => {
    if (result.isMatch && targetBalloon && !targetBalloon.popped) {
      handlePop(targetBalloon.id, targetBalloon.color);
    }
  };

  const isAllPopped = list.every(b => b.popped);

  const handleFinish = () => {
    soundFX.playSuccessFanfare();
    onSessionComplete(95, BALLOONS.map(b => b.color));
  };

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-pink-100 flex flex-col items-center text-center space-y-3">
      <div className="inline-block px-3 py-1 bg-pink-100 text-pink-800 font-bold text-xs rounded-full">
        🎈 Color Balloon Pop Game
      </div>

      <p className="text-sm font-bold text-slate-800">
        Say or pop the <span className="underline decoration-yellow-400 font-extrabold text-amber-600">{targetBalloon.color}</span> balloon!
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 my-2">
        {list.map(b => (
          <button
            key={b.id}
            disabled={b.popped}
            onClick={() => handlePop(b.id, b.color)}
            className={`w-16 h-24 rounded-t-full rounded-b-3xl flex items-center justify-center font-bold text-white shadow-lg transition transform ${
              b.popped ? 'scale-0 opacity-0' : 'hover:scale-110 active:scale-90 animate-bounce-slow'
            }`}
            style={{ backgroundColor: b.hex }}
          >
            🎈
          </button>
        ))}
      </div>

      {/* Voice Assistant Speech Recognition & Validation */}
      <LiveSpeechValidator
        key={targetColorIndex}
        expectedAnswer={targetBalloon.color}
        onValidationComplete={handleValidationComplete}
        onTeddySpeak={onTeddySpeak}
      />

      {isAllPopped && (
        <button
          onClick={handleFinish}
          className="mt-4 px-6 py-2.5 rounded-xl bg-slate-800 text-white font-bold text-sm shadow-md transition"
        >
          Finish Color Pops 🎉
        </button>
      )}
    </div>
  );
};
