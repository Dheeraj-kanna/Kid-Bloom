import React, { useState } from 'react';
import { ParentUser } from '../types';
import { MascotMelon } from './MascotMelon';
import { soundFX } from '../utils/soundEffects';
import { 
  Award, Flame, Star, CheckCircle2, TrendingUp, X, Clock, 
  Shield, Lock, Smile, Mic, PieChart, Activity, Heart, Sparkles 
} from 'lucide-react';

interface ParentDashboardModalProps {
  user: ParentUser;
  onClose: () => void;
  onOpenStore: () => void;
}

export const ParentDashboardModal: React.FC<ParentDashboardModalProps> = ({
  user,
  onClose,
  onOpenStore
}) => {
  // 4-Digit PIN Security state
  const savedPin = user.parentPin || localStorage.getItem('kidbloom_parent_pin') || '';
  const [currentSavedPin, setCurrentSavedPin] = useState<string>(savedPin);
  const [hasPin, setHasPin] = useState<boolean>(!!savedPin);

  const [enterPin, setEnterPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isCreatingPin, setIsCreatingPin] = useState(!savedPin);
  const [pinError, setPinError] = useState('');

  const [activeTab, setActiveTab] = useState<'analytics' | 'speech' | 'emotion' | 'consistency' | 'sessions' | 'favorites' | 'timeline'>('analytics');

  const handleCreatePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      soundFX.playPop();
      setPinError('PIN must be exactly 4 numeric digits (e.g. 2468)');
      return;
    }
    if (newPin !== confirmPin) {
      soundFX.playPop();
      setPinError('PINs do not match. Please enter matching 4 digits!');
      return;
    }

    // Save Created PIN
    localStorage.setItem('kidbloom_parent_pin', newPin);
    user.parentPin = newPin;
    setCurrentSavedPin(newPin);
    setHasPin(true);
    setIsCreatingPin(false);
    setIsUnlocked(true);
    setPinError('');
    soundFX.playSuccessFanfare();
  };

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (enterPin === currentSavedPin) {
      soundFX.playSuccessFanfare();
      setIsUnlocked(true);
      setPinError('');
    } else {
      soundFX.playPop();
      setPinError('Incorrect PIN. Please enter the PIN you created.');
    }
  };

  const handleRequestChangePin = () => {
    soundFX.playPop();
    setIsUnlocked(false);
    setIsCreatingPin(true);
    setNewPin('');
    setConfirmPin('');
    setPinError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md select-none overflow-y-auto">
      <div className="w-full max-w-4xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-slate-100 relative overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4 border-slate-100">
          <div className="flex items-center gap-3">
            <MascotMelon size={48} animate={false} />
            <div>
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                Parent Control Center <Lock className="w-5 h-5 text-emerald-600" />
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                Protected Security Zone • Child Profile: <span className="text-emerald-700 font-bold">{user.child.name}</span> ({user.child.age} yrs)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4-Digit PIN Security Barrier */}
        {!isUnlocked ? (
          <div className="py-10 text-center max-w-sm mx-auto space-y-4 my-auto">
            <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center border-2 border-emerald-300 shadow-sm">
              <Shield className="w-8 h-8 text-emerald-700" />
            </div>

            {isCreatingPin ? (
              /* MODE A: CREATE A NEW PIN */
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-800">
                    {hasPin ? 'Change Parent 4-Digit PIN 🔒' : 'Create Parent 4-Digit PIN 🔒'}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 mt-1">
                    Create your personal 4-digit security PIN to access parent controls.
                  </p>
                </div>

                <form onSubmit={handleCreatePin} className="space-y-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1 uppercase tracking-wider text-left">
                      Enter New 4-Digit PIN
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="••••"
                      className="w-full text-center text-2xl font-extrabold tracking-widest py-2.5 rounded-2xl bg-slate-100 border-2 border-slate-300 focus:border-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1 uppercase tracking-wider text-left">
                      Confirm New 4-Digit PIN
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                      placeholder="••••"
                      className="w-full text-center text-2xl font-extrabold tracking-widest py-2.5 rounded-2xl bg-slate-100 border-2 border-slate-300 focus:border-emerald-500 outline-none"
                    />
                  </div>

                  {pinError && <div className="text-xs font-bold text-rose-600">{pinError}</div>}

                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-emerald-600 text-white font-extrabold text-sm shadow-md hover:bg-emerald-700 transition btn-bubble"
                  >
                    Save PIN & Access Controls 🔒
                  </button>
                </form>
              </div>
            ) : (
              /* MODE B: ENTER CREATED PIN */
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-800">Enter Parent 4-Digit PIN 🔒</h3>
                  <p className="text-xs font-semibold text-slate-500 mt-1">
                    Enter your PIN to access parent analytics and session management.
                  </p>
                </div>

                <form onSubmit={handleVerifyPin} className="space-y-3">
                  <input
                    type="password"
                    maxLength={4}
                    value={enterPin}
                    onChange={(e) => setEnterPin(e.target.value)}
                    placeholder="••••"
                    className="w-full text-center text-2xl font-extrabold tracking-widest py-3 rounded-2xl bg-slate-100 border-2 border-slate-300 focus:border-emerald-500 outline-none"
                  />

                  {pinError && <div className="text-xs font-bold text-rose-600">{pinError}</div>}

                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-slate-800 text-white font-extrabold text-sm shadow-md hover:bg-slate-700 transition btn-bubble"
                  >
                    Unlock Parent Controls
                  </button>
                </form>
              </div>
            )}
          </div>
        ) : (
          /* Unlocked Parent Control Center */
          <div className="flex-1 flex flex-col pt-4 overflow-hidden">
            
            {/* Control Tabs Header */}
            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-3 border-b border-slate-100">
              <div className="flex gap-2">
                {[
                  { id: 'analytics', label: 'Analytics', icon: Activity },
                  { id: 'speech', label: 'Speech Trends', icon: Mic },
                  { id: 'emotion', label: 'Emotion Trends', icon: Smile },
                  { id: 'consistency', label: 'Learning Consistency', icon: Clock },
                  { id: 'sessions', label: 'Session Analytics', icon: PieChart },
                  { id: 'favorites', label: 'Favourite Modules', icon: Star },
                  { id: 'timeline', label: 'Improvement Timeline', icon: TrendingUp }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        soundFX.playPop();
                        setActiveTab(tab.id as any);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition flex items-center gap-1.5 ${
                        active ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" /> {tab.label}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={handleRequestChangePin}
                className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-xs border border-amber-300 flex items-center gap-1 whitespace-nowrap transition"
                title="Change or reset Parent PIN"
              >
                🔑 Change PIN
              </button>
            </div>

            {/* Tab Body Contents */}
            <div className="py-4 overflow-y-auto flex-1 space-y-4">
              
              {/* Analytics Overview */}
              {activeTab === 'analytics' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                      <span className="text-xs font-bold text-emerald-800 uppercase block">Speech Accuracy</span>
                      <span className="text-3xl font-extrabold text-emerald-900">94.8%</span>
                    </div>
                    <div className="p-4 bg-sky-50 rounded-2xl border border-sky-200">
                      <span className="text-xs font-bold text-sky-800 uppercase block">Daily Engagement</span>
                      <span className="text-3xl font-extrabold text-sky-900">{user.streakCount} Days Active</span>
                    </div>
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
                      <span className="text-xs font-bold text-amber-800 uppercase block">Total Stars</span>
                      <span className="text-3xl font-extrabold text-amber-900">{user.stars} Stars</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Speech Trends */}
              {activeTab === 'speech' && (
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-700 uppercase">Pronunciation & Syllable Fluency Growth</h4>
                  <p className="text-xs font-semibold text-slate-600">Child is pronouncing multi-syllables with 95% accuracy over the last 14 sessions.</p>
                </div>
              )}

              {/* Emotion Trends */}
              {activeTab === 'emotion' && (
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-700 uppercase">Emotional Stability & Camera Mirror Analytics</h4>
                  <div className="text-sm font-bold text-emerald-700">75% Happy • 20% Excited • 5% Focused</div>
                </div>
              )}

              {/* Learning Consistency */}
              {activeTab === 'consistency' && (
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-700 uppercase">Weekly Active Learning Grid</h4>
                  <div className="grid grid-cols-7 gap-2 text-center pt-2">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                      <div key={day} className="p-3 bg-emerald-100 border border-emerald-300 rounded-xl font-bold text-emerald-900 text-xs">
                        {day} • 100%
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Session Analytics */}
              {activeTab === 'sessions' && (
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-700 uppercase">Total Completed Sessions</h4>
                  <div className="text-2xl font-extrabold text-slate-800">{user.completedSessionIds.length} Total Sessions Completed</div>
                </div>
              )}

              {/* Favourite Modules */}
              {activeTab === 'favorites' && (
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-700 uppercase">Most Played Therapy Modules</h4>
                  <div className="text-xs font-bold text-slate-700 space-y-1">
                    <div>1. Speech Sound Adventure 🗣️ (Played 12 times)</div>
                    <div>2. Alphabet Phonics 🔤 (Played 9 times)</div>
                    <div>3. Conversation Buddy 💬 (Played 8 times)</div>
                  </div>
                </div>
              )}

              {/* Improvement Timeline */}
              {activeTab === 'timeline' && (
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-700 uppercase">Historical Improvement Milestones</h4>
                  <div className="space-y-2 text-xs font-bold text-slate-700">
                    <div className="p-2 bg-white rounded-xl border">Today • Completed Speech Sound Adventure (Score: 98%)</div>
                    <div className="p-2 bg-white rounded-xl border">Yesterday • Mastered Alphabet Phonics A–Z</div>
                    <div className="p-2 bg-white rounded-xl border">3 Days Ago • Achieved 5-Day Streak</div>
                  </div>
                </div>
              )}

            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setIsUnlocked(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Lock Controls 🔒
              </button>

              <button
                onClick={onClose}
                className="px-6 py-2 rounded-xl bg-slate-800 text-white font-extrabold text-xs shadow-md hover:bg-slate-700"
              >
                Done
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
