import React, { useState } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { Volume2 } from 'lucide-react';
import { LiveSpeechValidator } from '../LiveSpeechValidator';
import { SemanticMatchResult } from '../../utils/semanticMatcher';

interface AlphabetSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

export interface AlphabetItem {
  letter: string;
  object: string;
  emoji: string;
  sound: string;
  synonyms: string[];
}

export const ALPHABETS: AlphabetItem[] = [
  { letter: 'A', object: 'Apple', emoji: '🍎', sound: 'A is for Apple! /æ/ sound!', synonyms: ['A', 'Letter A', 'A for Apple', 'Apple'] },
  { letter: 'B', object: 'Bear', emoji: '🧸', sound: 'B is for Bear! /b/ sound!', synonyms: ['B', 'Letter B', 'B for Bear', 'Bear'] },
  { letter: 'C', object: 'Cat', emoji: '🐱', sound: 'C is for Cat! /k/ sound!', synonyms: ['C', 'Letter C', 'C for Cat', 'Cat'] },
  { letter: 'D', object: 'Dolphin', emoji: '🐬', sound: 'D is for Dolphin! /d/ sound!', synonyms: ['D', 'Letter D', 'D for Dolphin', 'Dolphin'] },
  { letter: 'E', object: 'Elephant', emoji: '🐘', sound: 'E is for Elephant! /e/ sound!', synonyms: ['E', 'Letter E', 'E for Elephant', 'Elephant'] },
  { letter: 'F', object: 'Fish', emoji: '🐟', sound: 'F is for Fish! /f/ sound!', synonyms: ['F', 'Letter F', 'F for Fish', 'Fish'] },
  { letter: 'G', object: 'Giraffe', emoji: '🦒', sound: 'G is for Giraffe! /g/ sound!', synonyms: ['G', 'Letter G', 'G for Giraffe', 'Giraffe'] },
  { letter: 'H', object: 'House', emoji: '🏠', sound: 'H is for House! /h/ sound!', synonyms: ['H', 'Letter H', 'H for House', 'House'] },
  { letter: 'I', object: 'Igloo', emoji: '🛖', sound: 'I is for Igloo! /i/ sound!', synonyms: ['I', 'Letter I', 'I for Igloo', 'Igloo'] },
  { letter: 'J', object: 'Jellyfish', emoji: '🪼', sound: 'J is for Jellyfish! /dʒ/ sound!', synonyms: ['J', 'Letter J', 'J for Jellyfish', 'Jellyfish'] },
  { letter: 'K', object: 'Kangaroo', emoji: '🦘', sound: 'K is for Kangaroo! /k/ sound!', synonyms: ['K', 'Letter K', 'K for Kangaroo', 'Kangaroo'] },
  { letter: 'L', object: 'Lion', emoji: '🦁', sound: 'L is for Lion! /l/ sound!', synonyms: ['L', 'Letter L', 'L for Lion', 'Lion'] },
  { letter: 'M', object: 'Monkey', emoji: '🐒', sound: 'M is for Monkey! /m/ sound!', synonyms: ['M', 'Letter M', 'M for Monkey', 'Monkey'] },
  { letter: 'N', object: 'Nest', emoji: '🪹', sound: 'N is for Nest! /n/ sound!', synonyms: ['N', 'Letter N', 'N for Nest', 'Nest'] },
  { letter: 'O', object: 'Owl', emoji: '🦉', sound: 'O is for Owl! /ɒ/ sound!', synonyms: ['O', 'Letter O', 'O for Owl', 'Owl'] },
  { letter: 'P', object: 'Penguin', emoji: '🐧', sound: 'P is for Penguin! /p/ sound!', synonyms: ['P', 'Letter P', 'P for Penguin', 'Penguin'] },
  { letter: 'Q', object: 'Queen', emoji: '👑', sound: 'Q is for Queen! /kw/ sound!', synonyms: ['Q', 'Letter Q', 'Q for Queen', 'Queen'] },
  { letter: 'R', object: 'Rainbow', emoji: '🌈', sound: 'R is for Rainbow! /r/ sound!', synonyms: ['R', 'Letter R', 'R for Rainbow', 'Rainbow'] },
  { letter: 'S', object: 'Sunflower', emoji: '🌻', sound: 'S is for Sunflower! /s/ sound!', synonyms: ['S', 'Letter S', 'S for Sunflower', 'Sunflower'] },
  { letter: 'T', object: 'Tiger', emoji: '🐯', sound: 'T is for Tiger! /t/ sound!', synonyms: ['T', 'Letter T', 'T for Tiger', 'Tiger'] },
  { letter: 'U', object: 'Umbrella', emoji: '☔', sound: 'U is for Umbrella! /ʌ/ sound!', synonyms: ['U', 'Letter U', 'U for Umbrella', 'Umbrella'] },
  { letter: 'V', object: 'Violin', emoji: '🎻', sound: 'V is for Violin! /v/ sound!', synonyms: ['V', 'Letter V', 'V for Violin', 'Violin'] },
  { letter: 'W', object: 'Watermelon', emoji: '🍉', sound: 'W is for Watermelon! /w/ sound!', synonyms: ['W', 'Letter W', 'W for Watermelon', 'Watermelon'] },
  { letter: 'X', object: 'Xylophone', emoji: '🎼', sound: 'X is for Xylophone! /z/ sound!', synonyms: ['X', 'Letter X', 'X for Xylophone', 'Xylophone'] },
  { letter: 'Y', object: 'Yak', emoji: '🐂', sound: 'Y is for Yak! /j/ sound!', synonyms: ['Y', 'Letter Y', 'Y for Yak', 'Yak'] },
  { letter: 'Z', object: 'Zebra', emoji: '🦓', sound: 'Z is for Zebra! /z/ sound!', synonyms: ['Z', 'Letter Z', 'Z for Zebra', 'Zebra'] }
];

export const AlphabetSession: React.FC<AlphabetSessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [practiced, setPracticed] = useState<string[]>([]);
  const current = ALPHABETS[currentIdx];

  const handleSpeak = () => {
    soundFX.playPop();
    onTeddySpeak(current.sound);
  };

  const handleValidationComplete = (result: SemanticMatchResult) => {
    if (result.isMatch) {
      if (!practiced.includes(current.letter)) {
        setPracticed(prev => [...prev, `${current.letter} (${current.object})`]);
      }
    }
  };

  const handleNext = () => {
    soundFX.playStarReward();
    if (currentIdx + 1 < ALPHABETS.length) {
      setCurrentIdx(currentIdx + 1);
    } else {
      soundFX.playSuccessFanfare();
      onSessionComplete(96, ALPHABETS.map(a => `${a.letter} - ${a.object}`));
    }
  };

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-indigo-100 flex flex-col items-center text-center space-y-3">
      <div className="inline-block px-3 py-1 bg-indigo-100 text-indigo-800 font-bold text-xs rounded-full">
        Letter {currentIdx + 1} of {ALPHABETS.length} • Phonics & Alphabet Quiz
      </div>

      <div className="flex items-center justify-center gap-4">
        <span className="text-6xl font-bold text-indigo-600">{current.letter}</span>
        <span className="text-6xl animate-bounce-slow">{current.emoji}</span>
      </div>

      <div className="text-2xl font-bold text-slate-800">
        Say: "{current.letter}"
      </div>

      <div className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3.5 py-1 rounded-full border border-indigo-200">
        {current.letter} for {current.object} {current.emoji}
      </div>

      <button
        onClick={handleSpeak}
        className="flex items-center gap-2 px-4 py-1.5 rounded-2xl bg-indigo-50 text-indigo-700 font-bold text-xs hover:bg-indigo-100 transition"
      >
        <Volume2 className="w-4 h-4 text-indigo-600" />
        Hear Phonics Sound 🔊
      </button>

      {/* Google Voice Assistant Style Live Speech & Strict Validation */}
      <LiveSpeechValidator
        key={currentIdx}
        expectedAnswer={current.synonyms}
        onValidationComplete={handleValidationComplete}
        onTeddySpeak={onTeddySpeak}
      />

      <button
        onClick={handleNext}
        className="mt-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold text-sm shadow-md hover:scale-105 transition btn-bubble"
      >
        {currentIdx + 1 === ALPHABETS.length ? 'Complete Alphabet Quiz 🎉' : 'Next Phonics Letter →'}
      </button>
    </div>
  );
};
