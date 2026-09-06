import React from 'react';
import { ParentUser, SupportedLanguage } from '../types';
import { MascotMelon } from './MascotMelon';
import { soundFX } from '../utils/soundEffects';
import { LANGUAGES, t, getSystemDateAndDay } from '../utils/language';
import { Star, ShoppingBag, LayoutDashboard, Flame, Volume2, VolumeX, LogOut, Globe, Calendar } from 'lucide-react';

interface HeaderNavbarProps {
  user: ParentUser;
  onOpenStore: () => void;
  onOpenDashboard: () => void;
  onLogout: () => void;
  onLanguageChange: (lang: SupportedLanguage) => void;
}

export const HeaderNavbar: React.FC<HeaderNavbarProps> = ({
  user,
  onOpenStore,
  onOpenDashboard,
  onLogout,
  onLanguageChange
}) => {
  const [isMuted, setIsMuted] = React.useState(soundFX.getMuted());
  const dateInfo = getSystemDateAndDay();

  const toggleSound = () => {
    const muted = soundFX.toggleMute();
    setIsMuted(muted);
  };

  return (
    <header className="sticky top-0 z-30 w-full px-4 py-3 bg-white/80 backdrop-blur-md border-b-2 border-white/90 shadow-sm flex items-center justify-between">
      {/* Logo */}
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => soundFX.playPop()}>
        <MascotMelon size={42} animate={false} />
        <div className="flex flex-col">
          <span className="text-2xl font-bold bg-gradient-to-r from-bloom-green via-bloom-sky to-bloom-purple bg-clip-text text-transparent leading-none">
            KidBloom
          </span>
          <span className="text-[10px] font-bold text-amber-600 tracking-wider uppercase">
            AI Learning World
          </span>
        </div>
      </div>

      {/* Center Child Badge & Streak & Current Day Fix (Requirement 7) */}
      <div className="hidden lg:flex items-center gap-3">
        {/* Dynamic System Day & Date Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-100 border border-purple-300 text-purple-900 font-bold text-xs shadow-xs">
          <Calendar className="w-4 h-4 text-purple-600" />
          <span>{dateInfo.fullDisplay}</span>
        </div>

        {/* Streak pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-bold text-sm shadow-sm">
          <Flame className="w-5 h-5 text-orange-500 fill-orange-500 animate-bounce" />
          <span>{user.streakCount} {t('dayStreak', user.language)}</span>
        </div>

        {/* Stars pill */}
        <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-yellow-100 border border-yellow-300 text-amber-900 font-bold text-sm shadow-sm">
          <Star className="w-5 h-5 text-yellow-500 fill-yellow-400 star-shine" />
          <span>{user.stars} {t('stars', user.language)}</span>
        </div>
      </div>


      {/* Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        
        {/* Language Selector */}
        <div className="relative flex items-center bg-slate-100 px-2.5 py-1.5 rounded-xl border border-slate-200">
          <Globe className="w-4 h-4 text-slate-500 mr-1.5" />
          <select
            value={user.language}
            onChange={(e) => {
              soundFX.playPop();
              onLanguageChange(e.target.value as SupportedLanguage);
            }}
            className="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.nativeName}
              </option>
            ))}
          </select>
        </div>

        {/* Reward Store Button */}
        <button
          onClick={() => {
            soundFX.playPop();
            onOpenStore();
          }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-gradient-to-r from-pink-400 to-purple-400 text-white font-bold text-xs sm:text-sm shadow-md hover:scale-105 transition btn-bubble"
        >
          <ShoppingBag className="w-4 h-4" />
          <span className="hidden sm:inline">{t('rewardShop', user.language)}</span>
        </button>

        {/* Parent Dashboard Button */}
        <button
          onClick={() => {
            soundFX.playPop();
            onOpenDashboard();
          }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-md hover:bg-slate-700 transition btn-bubble"
        >
          <LayoutDashboard className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">{t('parentDashboard', user.language)}</span>
        </button>

        {/* Sound Toggle */}
        <button
          onClick={toggleSound}
          className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
          title="Toggle Sound"
        >
          {isMuted ? <VolumeX className="w-5 h-5 text-rose-500" /> : <Volume2 className="w-5 h-5 text-emerald-600" />}
        </button>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
          title={t('logout', user.language)}
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
