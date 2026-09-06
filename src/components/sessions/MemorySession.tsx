import React, { useState } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { Sparkles } from 'lucide-react';

interface MemorySessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

const CARDS_DATA = ['🍎', '🐼', '🎈', '⭐', '🍎', '🐼', '🎈', '⭐'];

export const MemorySession: React.FC<MemorySessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  const [cards, setCards] = useState(() => CARDS_DATA.map((emoji, id) => ({ id, emoji, flipped: false, matched: false })));
  const [selectedCards, setSelectedCards] = useState<number[]>([]);

  const handleCardClick = (index: number) => {
    if (cards[index].flipped || cards[index].matched || selectedCards.length === 2) return;

    soundFX.playPop();
    const updated = [...cards];
    updated[index].flipped = true;
    setCards(updated);

    const newSelected = [...selectedCards, index];
    setSelectedCards(newSelected);

    if (newSelected.length === 2) {
      const [first, second] = newSelected;
      if (cards[first].emoji === cards[second].emoji) {
        soundFX.playStarReward();
        onTeddySpeak('Awesome match! Your memory is super strong!');
        setTimeout(() => {
          setCards(prev => prev.map((c, i) => i === first || i === second ? { ...c, matched: true } : c));
          setSelectedCards([]);
        }, 500);
      } else {
        setTimeout(() => {
          setCards(prev => prev.map((c, i) => i === first || i === second ? { ...c, flipped: false } : c));
          setSelectedCards([]);
        }, 800);
      }
    }
  };

  const isAllMatched = cards.every(c => c.matched);

  const handleFinish = () => {
    soundFX.playSuccessFanfare();
    onSessionComplete(98, ['Memory Matching', 'Visual Recall']);
  };

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-yellow-100 flex flex-col items-center text-center">
      <div className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 font-bold text-xs rounded-full mb-3">
        🧠 Memory Card Matching Game
      </div>

      <p className="text-sm font-semibold text-slate-600 mb-4">
        Flip cards and match the matching pairs!
      </p>

      <div className="grid grid-cols-4 gap-3 max-w-xs my-2">
        {cards.map((card, idx) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(idx)}
            className={`w-16 h-20 rounded-2xl border-2 text-3xl font-bold transition flex items-center justify-center shadow-md ${
              card.flipped || card.matched
                ? 'bg-yellow-100 border-yellow-400 rotate-0'
                : 'bg-gradient-to-b from-indigo-400 to-purple-500 border-indigo-300 text-white'
            }`}
          >
            {card.flipped || card.matched ? card.emoji : '❓'}
          </button>
        ))}
      </div>

      {isAllMatched && (
        <button
          onClick={handleFinish}
          className="mt-6 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-base shadow-md transition btn-bubble"
        >
          Complete Memory Game 🎉
        </button>
      )}
    </div>
  );
};
