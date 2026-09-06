import React, { useState } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { LiveSpeechValidator } from '../LiveSpeechValidator';
import { SemanticMatchResult } from '../../utils/semanticMatcher';
import { Layers, Star } from 'lucide-react';

interface CountingSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

export function numberToWord(n: number): string {
  if (n === 100) return 'One Hundred';
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one === 0 ? TENS[ten] : `${TENS[ten]} ${ONES[one]}`;
}

export function getExpectedAnswer(n: number): string[] {
  const word = numberToWord(n);
  const hyphenated = word.replace(' ', '-');
  const arr = [word, `${n}`, `Count ${n}`];
  if (hyphenated !== word) arr.push(hyphenated);
  if (n === 100) arr.push('Hundred');
  return arr;
}

export const CountingSession: React.FC<CountingSessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  // 10 Sets of 10 numbers each (Set 0: 1-10, Set 1: 11-20, ..., Set 9: 91-100)
  const [currentSetIndex, setSetIndex] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('kidbloom_counting_set_index');
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed < 10) {
          return parsed;
        }
      }
    } catch (e) {}
    return 0;
  });

  const setStartNum = currentSetIndex * 10 + 1;
  const setEndNum = (currentSetIndex + 1) * 10;
  const [currentNumber, setCurrentNumber] = useState<number>(setStartNum);
  const [practicedNumbers, setPracticedNumbers] = useState<string[]>([]);

  const word = numberToWord(currentNumber);
  const expectedAnswers = getExpectedAnswer(currentNumber);

  const handleNextNumber = () => {
    soundFX.playPop();
    if (currentNumber < setEndNum) {
      const next = currentNumber + 1;
      setCurrentNumber(next);
      onTeddySpeak(`Count: ${next} (${numberToWord(next)})!`);
    }
  };

  const handleNextSet = () => {
    soundFX.playStarReward();
    if (currentSetIndex < 9) {
      const nextSet = currentSetIndex + 1;
      setSetIndex(nextSet);
      const nextStart = nextSet * 10 + 1;
      setCurrentNumber(nextStart);
      try {
        localStorage.setItem('kidbloom_counting_set_index', nextSet.toString());
      } catch (e) {}
      onTeddySpeak(`Starting Set ${nextSet + 1}: Let's count from ${nextStart} to ${nextStart + 9}!`);
    }
  };

  const handleSelectSet = (newSetIdx: number) => {
    soundFX.playPop();
    setSetIndex(newSetIdx);
    const newStart = newSetIdx * 10 + 1;
    setCurrentNumber(newStart);
    try {
      localStorage.setItem('kidbloom_counting_set_index', newSetIdx.toString());
    } catch (e) {}
  };

  const handleValidationComplete = (result: SemanticMatchResult) => {
    if (result.isMatch) {
      if (!practicedNumbers.includes(`Number ${currentNumber}`)) {
        setPracticedNumbers(prev => [...prev, `${currentNumber} (${word})`]);
      }
      if (currentNumber < setEndNum) {
        handleNextNumber();
      }
    }
  };

  const handleFinish = () => {
    soundFX.playSuccessFanfare();
    const nextSet = (currentSetIndex + 1) % 10;
    try {
      localStorage.setItem('kidbloom_counting_set_index', nextSet.toString());
    } catch (e) {}

    onSessionComplete(98, practicedNumbers.length > 0 ? practicedNumbers : [`Counting ${setStartNum} to ${setEndNum}`, '1 to 100 Quest']);
  };

  // Calculate stars in current set (1 to 10 stars)
  const setStepCount = (currentNumber - 1) % 10 + 1;

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-emerald-100 flex flex-col items-center text-center space-y-3">
      {/* Set Header Info */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-full">
          <Layers className="w-3.5 h-3.5 text-emerald-600" />
          <span>Question Set {currentSetIndex + 1} of 10 (Numbers {setStartNum}-{setEndNum} of 100)</span>
        </div>

        <div className="inline-block px-3 py-1 bg-sky-100 text-sky-800 font-bold text-xs rounded-full">
          Number {currentNumber} of 100 • Counting 1 to 100 Activity
        </div>
      </div>

      {/* Set Selector Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1 py-1 max-w-xl">
        {Array.from({ length: 10 }).map((_, i) => {
          const sStart = i * 10 + 1;
          const sEnd = (i + 1) * 10;
          return (
            <button
              key={i}
              onClick={() => handleSelectSet(i)}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition ${
                currentSetIndex === i
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              title={`Switch to Set ${i + 1} (${sStart}-${sEnd})`}
            >
              {sStart}-{sEnd}
            </button>
          );
        })}
      </div>

      <p className="text-xs font-semibold text-slate-600">
        Count aloud: Say <span className="font-extrabold text-emerald-700 text-sm">"{word}"</span> or <span className="font-extrabold text-emerald-700 text-sm">"{currentNumber}"</span>!
      </p>

      {/* Star Visualization */}
      <div className="flex flex-wrap items-center justify-center gap-2 my-1 max-w-md min-h-[48px]">
        {Array.from({ length: setStepCount }).map((_, i) => (
          <span key={i} className="text-3xl star-shine">⭐</span>
        ))}
      </div>

      <div className="text-4xl font-extrabold text-emerald-600 my-1">
        {currentNumber} • {word}
      </div>

      {/* Voice Assistant Speech Recognition & Validation */}
      <LiveSpeechValidator
        key={currentNumber}
        expectedAnswer={expectedAnswers}
        onValidationComplete={handleValidationComplete}
        onTeddySpeak={onTeddySpeak}
      />

      {currentNumber < setEndNum ? (
        <button
          onClick={handleNextNumber}
          className="mt-2 px-6 py-2.5 rounded-2xl bg-emerald-500 text-white font-bold text-sm shadow-md hover:bg-emerald-600 transition btn-bubble"
        >
          Add Next Star ⭐ ({currentNumber + 1})
        </button>
      ) : currentSetIndex < 9 ? (
        <button
          onClick={handleNextSet}
          className="mt-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm shadow-md hover:scale-105 transition btn-bubble"
        >
          Proceed to Set {currentSetIndex + 2} ({setEndNum + 1} to {setEndNum + 10}) →
        </button>
      ) : (
        <button
          onClick={handleFinish}
          className="mt-2 px-6 py-2.5 rounded-2xl bg-slate-800 text-white font-bold text-sm shadow-md transition hover:bg-slate-700"
        >
          Complete Counting 1 to 100 Quiz 🎉
        </button>
      )}
    </div>
  );
};
