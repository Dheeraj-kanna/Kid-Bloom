import React, { useState } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { Sparkles, Heart, CheckCircle2, Layers } from 'lucide-react';

interface GoodHabitsSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

export interface HabitItem {
  title: string;
  emoji: string;
  question: string;
  options: string[];
  correct: number;
  lesson: string;
}

export const ALL_HABITS: HabitItem[] = [
  // Set 1 (Questions 1-5)
  {
    title: 'Brushing Teeth',
    emoji: '🪥',
    question: 'How many times a day should we brush our teeth with happy bubbles?',
    options: ['Twice a day (Morning & Night)', 'Once a month', 'Never'],
    correct: 0,
    lesson: 'Brushing twice daily keeps your smile shining bright!'
  },
  {
    title: 'Sharing Toys',
    emoji: '🧸',
    question: 'What do good friends do when playing with toys?',
    options: ['Share and take turns happily', 'Hide toys away', 'Cry loudly'],
    correct: 0,
    lesson: 'Sharing brings twice as much joy and fun!'
  },
  {
    title: 'Washing Hands',
    emoji: '🧼',
    question: 'When should we wash our hands with soap and water?',
    options: ['Before eating and after playing outside', 'Only once a week', 'Never wash hands'],
    correct: 0,
    lesson: 'Washing hands washes away germs and keeps you healthy!'
  },
  {
    title: 'Saying Thank You',
    emoji: '🙏',
    question: 'What magic word do we say when someone helps us or gives a gift?',
    options: ['Thank You!', 'Go away', 'Nothing'],
    correct: 0,
    lesson: 'Saying Thank You spreads kindness everywhere!'
  },
  {
    title: 'Eating Vegetables',
    emoji: '🥦',
    question: 'Why is eating fresh green vegetables good for our body?',
    options: ['Makes us strong, healthy and full of energy', 'Makes us sleepy', 'Does nothing'],
    correct: 0,
    lesson: 'Veggies give you super strength and superpowers!'
  },

  // Set 2 (Questions 6-10)
  {
    title: 'Cleaning Up Toys',
    emoji: '🧹',
    question: 'What should we do after finishing playing with our toys?',
    options: ['Put them back nicely in the toy box', 'Leave them all over the floor', 'Throw them around'],
    correct: 0,
    lesson: 'Cleaning up makes your room neat and safe!'
  },
  {
    title: 'Early to Bed',
    emoji: '🌙',
    question: 'Why is it important to go to sleep early at night?',
    options: ['Rests your body and helps your brain grow big', 'So you can stay awake all night', 'Because sleeping is boring'],
    correct: 0,
    lesson: 'Good sleep gives you energy for exciting new adventures!'
  },
  {
    title: 'Covering Coughs',
    emoji: '🤧',
    question: 'How should we cover our mouth when we cough or sneeze?',
    options: ['Cover with an elbow or tissue', 'Cough towards friends', 'Do not cover'],
    correct: 0,
    lesson: 'Covering your cough protects everyone around you!'
  },
  {
    title: 'Drinking Water',
    emoji: '💧',
    question: 'What is the best healthy drink to stay hydrated all day?',
    options: ['Pure fresh water', 'Fizzy sugary soda', 'Empty cups'],
    correct: 0,
    lesson: 'Water keeps your brain active and body refreshed!'
  },
  {
    title: 'Saying Please',
    emoji: '🤝',
    question: 'What polite word do we use when asking for help or a favor?',
    options: ['Please', 'Give it now', 'Hey you'],
    correct: 0,
    lesson: 'Please is a wonderful magic word that shows respect!'
  },

  // Set 3 (Questions 11-15)
  {
    title: 'Eating Breakfast',
    emoji: '🥣',
    question: 'Why is eating a healthy breakfast every morning important?',
    options: ['Powers up your body for an active morning', 'Makes you feel tired', 'Skipping is better'],
    correct: 0,
    lesson: 'A healthy breakfast fuels your day with energy!'
  },
  {
    title: 'Listening to Parents & Teachers',
    emoji: '👂',
    question: 'What should we do when parents or teachers speak to us?',
    options: ['Listen carefully and respectfully', 'Run away and ignore', 'Make loud noise'],
    correct: 0,
    lesson: 'Listening helps us learn smart and stay safe!'
  },
  {
    title: 'Being Honest',
    emoji: '🌟',
    question: 'What should you do if you accidentally break a toy or make a mistake?',
    options: ['Tell the truth honestly and say sorry', 'Blame someone else', 'Hide the broken piece'],
    correct: 0,
    lesson: 'Honesty builds trust and makes your heart happy!'
  },
  {
    title: 'Outdoor Exercise & Play',
    emoji: '🏃',
    question: 'Why is playing active games outdoors good for you?',
    options: ['Builds strong muscles and a healthy heart', 'Makes you weak', 'Is not fun'],
    correct: 0,
    lesson: 'Running and playing keeps your body fit and strong!'
  },
  {
    title: 'Saying Sorry',
    emoji: '❤️',
    question: 'What do we say when we hurt someone\'s feelings by mistake?',
    options: ['I am sorry', 'I don\'t care', 'Laugh out loud'],
    correct: 0,
    lesson: 'Saying Sorry heals friendships and shows kindness!'
  },

  // Set 4 (Questions 16-20)
  {
    title: 'Bathing Daily',
    emoji: '🛁',
    question: 'Why do we take a warm bath or shower every day?',
    options: ['Keeps your skin clean, fresh and smelling great', 'To get dirty', 'Bathing is unnecessary'],
    correct: 0,
    lesson: 'Daily baths keep you sparkling clean and fresh!'
  },
  {
    title: 'Helping Around the House',
    emoji: '🧺',
    question: 'How can you be a helpful superstar at home?',
    options: ['Help pick up books and set the table', 'Make a big mess', 'Refuse to help'],
    correct: 0,
    lesson: 'Helping family brings happy smiles to everyone!'
  },
  {
    title: 'Using Trash Bins',
    emoji: '🗑️',
    question: 'Where should we throw candy wrappers and paper waste?',
    options: ['Inside the trash bin / dustbin', 'On the floor or street', 'Under the bed'],
    correct: 0,
    lesson: 'Using trash bins keeps our planet clean and green!'
  },
  {
    title: 'Reading Books',
    emoji: '📖',
    question: 'Why is reading storybooks a wonderful daily habit?',
    options: ['Expands your imagination and vocabulary', 'Makes you forget words', 'Is useless'],
    correct: 0,
    lesson: 'Reading opens doors to magical new worlds!'
  },
  {
    title: 'Kindness to Animals',
    emoji: '🐾',
    question: 'How should we treat pets and animals around us?',
    options: ['Be gentle, loving and kind to them', 'Scare them away', 'Pull their tail'],
    correct: 0,
    lesson: 'Being kind to animals makes you a true hero!'
  }
];

export const GoodHabitsSession: React.FC<GoodHabitsSessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  const [currentSetIndex, setSetIndex] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('kidbloom_good_habits_set_index');
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed < 4) {
          return parsed;
        }
      }
    } catch (e) {}
    return 0;
  });

  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [practiced, setPracticed] = useState<string[]>([]);

  const currentSetQuestions = ALL_HABITS.slice(currentSetIndex * 5, currentSetIndex * 5 + 5);
  const current = currentSetQuestions[questionIndex];

  const handleSelect = (idx: number) => {
    setSelected(idx);
    if (idx === current.correct) {
      soundFX.playStarReward();
      onTeddySpeak(`Super star! ${current.lesson}`);
      if (!practiced.includes(current.title)) {
        setPracticed(prev => [...prev, current.title]);
      }
    } else {
      soundFX.playPop();
      onTeddySpeak(`Good try! Let's choose the best healthy habit option!`);
    }
  };

  const handleNext = () => {
    if (questionIndex + 1 < currentSetQuestions.length) {
      setQuestionIndex(questionIndex + 1);
      setSelected(null);
    } else {
      soundFX.playSuccessFanfare();
      const nextSet = (currentSetIndex + 1) % 4;
      try {
        localStorage.setItem('kidbloom_good_habits_set_index', nextSet.toString());
      } catch (e) {}

      onSessionComplete(95, practiced.length > 0 ? practiced : currentSetQuestions.map(q => q.title));
    }
  };

  const handleSelectSet = (newSetIdx: number) => {
    soundFX.playPop();
    setSetIndex(newSetIdx);
    setQuestionIndex(0);
    setSelected(null);
    setPracticed([]);
    try {
      localStorage.setItem('kidbloom_good_habits_set_index', newSetIdx.toString());
    } catch (e) {}
  };

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-emerald-100 flex flex-col items-center text-center space-y-3">
      {/* Set Header Info */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-full">
          <Layers className="w-3.5 h-3.5 text-emerald-600" />
          <span>Question Set {currentSetIndex + 1} of 4 (Questions {currentSetIndex * 5 + 1}-{currentSetIndex * 5 + 5} of 20)</span>
        </div>

        <div className="inline-block px-3 py-1 bg-sky-100 text-sky-800 font-bold text-xs rounded-full">
          Question {questionIndex + 1} of 5 • Good Habits Learning
        </div>
      </div>

      {/* Set Selector Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 py-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <button
            key={i}
            onClick={() => handleSelectSet(i)}
            className={`px-3 py-0.5 rounded-lg text-[11px] font-extrabold transition ${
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

      <div className="text-6xl my-2 animate-bounce-slow">{current.emoji}</div>
      <h3 className="text-xl font-bold text-slate-800 mb-1">{current.title}</h3>
      <p className="text-sm font-semibold text-slate-600 max-w-md mb-4">"{current.question}"</p>

      <div className="space-y-2.5 w-full max-w-md">
        {current.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => handleSelect(i)}
            className={`w-full p-3.5 rounded-2xl border-2 font-bold text-sm transition flex items-center justify-between ${
              selected === i
                ? i === current.correct
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                  : 'bg-rose-100 border-rose-400 text-rose-900'
                : 'bg-white border-slate-200 hover:border-emerald-300 text-slate-700'
            }`}
          >
            <span>{opt}</span>
            {selected === i && i === current.correct && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          </button>
        ))}
      </div>

      {selected !== null && (
        <button
          onClick={handleNext}
          className="mt-6 px-6 py-2.5 rounded-xl bg-slate-800 text-white font-bold text-sm hover:bg-slate-700 transition"
        >
          {questionIndex + 1 === currentSetQuestions.length ? `Finish Set ${currentSetIndex + 1} Habits Lesson 🎉` : 'Next Habit →'}
        </button>
      )}
    </div>
  );
};
