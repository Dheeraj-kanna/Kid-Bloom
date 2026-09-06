import React from 'react';
import { soundFX } from '../utils/soundEffects';
import { Home, MessageSquare, Gift, TrendingUp, Lock } from 'lucide-react';

export type ActiveTab = 'dashboard1' | 'dashboard2' | 'dashboard3' | 'dashboard4' | 'parentControl';

interface FloatingNavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onRequestParentControl: () => void;
}

export const FloatingNavbar: React.FC<FloatingNavbarProps> = ({
  activeTab,
  onSelectTab,
  onRequestParentControl
}) => {
  const tabs = [
    {
      id: 'dashboard1' as ActiveTab,
      label: 'Core Therapy',
      icon: Home,
      color: 'from-emerald-400 to-teal-500'
    },
    {
      id: 'dashboard2' as ActiveTab,
      label: 'Speech & Voice',
      icon: MessageSquare,
      color: 'from-sky-400 to-blue-500'
    },
    {
      id: 'dashboard3' as ActiveTab,
      label: 'Reward Adventure',
      icon: Gift,
      color: 'from-amber-400 to-pink-500'
    },
    {
      id: 'dashboard4' as ActiveTab,
      label: 'Growth Progress',
      icon: TrendingUp,
      color: 'from-purple-400 to-indigo-500'
    }
  ];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 px-3 py-2 bg-white/70 backdrop-blur-xl border-2 border-white/90 shadow-2xl rounded-full flex items-center gap-1 sm:gap-2 max-w-[95vw] overflow-x-auto transition-all">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => {
              soundFX.playPop();
              onSelectTab(tab.id);
            }}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full font-extrabold text-xs transition-all duration-300 whitespace-nowrap btn-bubble ${
              isActive
                ? `bg-gradient-to-r ${tab.color} text-white shadow-lg scale-105`
                : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'animate-bounce' : ''}`} />
            <span>{tab.label}</span>
          </button>
        );
      })}

      <div className="w-[1px] h-6 bg-slate-300/60 mx-1" />

      {/* Parent Control Center Trigger */}
      <button
        onClick={() => {
          soundFX.playPop();
          onRequestParentControl();
        }}
        className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full font-extrabold text-xs transition-all duration-300 whitespace-nowrap btn-bubble ${
          activeTab === 'parentControl'
            ? 'bg-slate-800 text-white shadow-lg scale-105'
            : 'bg-slate-800/90 text-white hover:bg-slate-900'
        }`}
      >
        <Lock className="w-4 h-4 text-emerald-400" />
        <span className="hidden sm:inline">Parent Controls</span>
      </button>
    </div>
  );
};
