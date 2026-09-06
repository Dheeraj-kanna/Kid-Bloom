import React, { useState, useEffect } from 'react';
import { ParentUser, SessionCategory, SessionItem } from '../types';
import { MascotMelon } from './MascotMelon';
import { MascotTeddy } from './MascotTeddy';
import { MascotPanda } from './MascotPanda';
import { soundFX } from '../utils/soundEffects';
import { t, getSystemDateAndDay } from '../utils/language';
import { Star, Flame, Sparkles, Play, Gift, Calendar } from 'lucide-react';

interface HomePageProps {
  user: ParentUser;
  onLaunchSession: (category: SessionCategory) => void;
  onOpenStore: () => void;
  onOpenDashboard: () => void;
}

const MASCOT_POOL = [
  { emoji: '🐼', name: 'Panda Companion' },
  { emoji: '🦁', name: 'Leo the Lion' },
  { emoji: '🐯', name: 'Tippy Tiger' },
  { emoji: '🐘', name: 'Elly Elephant' },
  { emoji: '🐒', name: 'Minko Monkey' },
  { emoji: '🧸', name: 'Teddy Teacher' },
  { emoji: '🐰', name: 'Rosie Rabbit' },
  { emoji: '🐧', name: 'Pippin Penguin' },
  { emoji: '🦊', name: 'Foxy Fox' },
  { emoji: '🦖', name: 'Baby Dino' }
];

const ALL_SESSIONS: SessionItem[] = [
  {
    id: 'pronunciation',
    titleKey: 'pronunciation',
    category: 'pronunciation',
    descriptionKey: 'Candy Land • Clear speech & multi-syllables',
    durationMinutes: 5,
    icon: '🍬',
    themeGradient: 'from-pink-400 via-rose-400 to-amber-400',
    starsReward: 5
  },
  {
    id: 'alphabet',
    titleKey: 'alphabet',
    category: 'alphabet',
    descriptionKey: 'Rainbow Classroom • Phonics & letters A–Z',
    durationMinutes: 5,
    icon: '🌈',
    themeGradient: 'from-purple-400 via-indigo-400 to-sky-400',
    starsReward: 5
  },
  {
    id: 'good-habits',
    titleKey: 'habits',
    category: 'good-habits',
    descriptionKey: 'Home Playroom • Manner & routine habits',
    durationMinutes: 5,
    icon: '🏠',
    themeGradient: 'from-amber-400 via-yellow-400 to-emerald-400',
    starsReward: 5
  },
  {
    id: 'animal-recognition',
    titleKey: 'animals',
    category: 'animal-recognition',
    descriptionKey: 'Jungle Safari • Wild sounds & name pronunciation',
    durationMinutes: 5,
    icon: '🦁',
    themeGradient: 'from-amber-500 via-orange-500 to-red-500',
    starsReward: 5
  },
  {
    id: 'object-recognition',
    titleKey: 'objects',
    category: 'object-recognition',
    descriptionKey: 'Playroom Quest • Word naming & object identification',
    durationMinutes: 5,
    icon: '🔍',
    themeGradient: 'from-cyan-500 via-blue-500 to-indigo-500',
    starsReward: 5
  },
  {
    id: 'counting',
    titleKey: 'counting',
    category: 'counting',
    descriptionKey: 'Zoo Farm • Count 1 to 100 out loud',
    durationMinutes: 4,
    icon: '⭐',
    themeGradient: 'from-emerald-400 via-teal-400 to-green-500',
    starsReward: 5
  },
  {
    id: 'shape-recognition',
    titleKey: 'shapes',
    category: 'shape-recognition',
    descriptionKey: 'Space Castle • 2D & 3D shapes speech quiz',
    durationMinutes: 4,
    icon: '🚀',
    themeGradient: 'from-indigo-500 via-purple-500 to-slate-800',
    starsReward: 4
  },
  {
    id: 'relax',
    titleKey: 'relax',
    category: 'relax',
    descriptionKey: 'Mindful Sanctuary • Calming videos & relaxation break',
    durationMinutes: 3,
    icon: '🧘',
    themeGradient: 'from-emerald-400 via-teal-400 to-cyan-500',
    starsReward: 5
  }
];

export const HomePage: React.FC<HomePageProps> = ({
  user,
  onLaunchSession,
  onOpenStore,
  onOpenDashboard
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SessionCategory>('pronunciation');
  const [randomMascot, setRandomMascot] = useState(MASCOT_POOL[0]);
  const dateInfo = getSystemDateAndDay();

  useEffect(() => {
    // Pick random mascot pair on mount/login
    const randomIndex = Math.floor(Math.random() * MASCOT_POOL.length);
    setRandomMascot(MASCOT_POOL[randomIndex]);
  }, []);

  const currentSession = ALL_SESSIONS.find(s => s.category === selectedCategory) || ALL_SESSIONS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 select-none z-10 relative">
      
      {/* Top Banner & Encouragement */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-white/90 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Left Welcome Text */}
        <div className="flex-1 space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pastel-yellow border border-amber-200 text-amber-900 font-bold text-xs">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>Dashboard 1 • Core Therapy Hub</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">
            {t('welcome', user.language)}, <span className="bg-gradient-to-r from-bloom-green to-bloom-sky bg-clip-text text-transparent">{user.parentName}</span>! 👋
          </h1>

          <p className="text-base font-semibold text-slate-600 max-w-xl">
            "You are doing incredible with <span className="text-amber-600 font-bold">{user.child.name}</span>! Let’s enjoy a fun learning session together today!"
          </p>

          {/* Today's Streak & Reward Progress & Current Day Fix */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-100 border border-purple-300 text-purple-900 font-bold text-xs shadow-xs">
              <Calendar className="w-4 h-4 text-purple-600" />
              <span>{dateInfo.fullDisplay}</span>
            </div>

            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-100/90 border border-amber-300 font-bold text-sm text-amber-900 shadow-xs">
              <Flame className="w-5 h-5 text-orange-500 fill-orange-400 animate-bounce" />
              <span>{user.streakCount} {t('dayStreak', user.language)} ⭐</span>
            </div>

            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-pink-100/90 border border-pink-300 font-bold text-sm text-pink-900 shadow-xs">
              <Gift className="w-5 h-5 text-pink-600" />
              <span>{t('stars', user.language)}: {user.stars}</span>
            </div>
          </div>
        </div>

        {/* Right Random Companion Mascot Display */}
        <div className="flex items-center gap-4 bg-white/80 p-4 rounded-3xl border-2 border-white shadow-md">
          <MascotTeddy isDancing={true} size={110} />
          <div className="text-center">
            <span className="text-5xl animate-bounce-slow inline-block">{randomMascot.emoji}</span>
            <span className="block text-[11px] font-bold text-slate-600 mt-1">{randomMascot.name}</span>
          </div>
        </div>
      </div>

      {/* Main Learning Activities Grid (3-4 Columns, Large Landscape Cards) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <span>Core Therapy Modules</span>
            <span className="text-xs font-semibold text-slate-500 bg-white/80 px-3 py-1 rounded-full border">7 Core Modules</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {ALL_SESSIONS.map((session) => {
            const isSelected = session.category === selectedCategory;
            return (
              <div
                key={session.id}
                onClick={() => {
                  soundFX.playPop();
                  setSelectedCategory(session.category);
                }}
                className={`p-5 rounded-3xl bg-gradient-to-br ${session.themeGradient} text-white shadow-lg transition transform cursor-pointer flex flex-col justify-between h-48 border-4 ${
                  isSelected ? 'border-white scale-[1.03] shadow-xl' : 'border-transparent hover:scale-[1.02]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-4xl p-2 bg-white/20 backdrop-blur rounded-2xl">{session.icon}</span>
                    <span className="px-3 py-1 bg-white/30 rounded-full text-xs font-extrabold shadow-xs">
                      +{session.starsReward} Stars
                    </span>
                  </div>

                  <h4 className="font-extrabold text-white text-lg leading-snug drop-shadow-xs">
                    {t(session.titleKey, user.language)}
                  </h4>
                  <p className="text-xs font-medium text-white/90 mt-1 line-clamp-2">
                    {session.descriptionKey}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/20 mt-2">
                  <span className="text-xs font-bold text-white/90">{session.durationMinutes} Minutes</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      soundFX.playPop();
                      onLaunchSession(session.category);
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
      </div>

    </div>
  );
};
