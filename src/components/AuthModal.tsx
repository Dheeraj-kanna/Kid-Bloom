import React, { useState } from 'react';
import { MascotPanda } from './MascotPanda';
import { MascotMelon } from './MascotMelon';
import { ParentUser } from '../types';
import { soundFX } from '../utils/soundEffects';
import { Heart, Sparkles, User, Lock, Mail, Baby, Calendar, Palette, Cat } from 'lucide-react';

interface AuthModalProps {
  onLoginSuccess: (user: ParentUser) => void;
}

const AVATAR_OPTIONS = ['🦁', '🦄', '🐼', '🐰', '🐯', '🐬', '🐘', '🦊', '🦒', '🐶'];

export const AuthModal: React.FC<AuthModalProps> = ({ onLoginSuccess }) => {
  const [isSignup, setIsSignup] = useState(true);

  // Form states
  const [parentName, setParentName] = useState('Sarah Johnson');
  const [email, setEmail] = useState('parent@kidbloom.com');
  const [password, setPassword] = useState('parent123');
  const [confirmPassword, setConfirmPassword] = useState('parent123');
  const [childName, setChildName] = useState('Leo');
  const [gender, setGender] = useState<'boy' | 'girl' | 'prefer-not-to-say'>('boy');
  const [age, setAge] = useState(5);
  const [dob, setDob] = useState('2021-05-14');
  const [avatar, setAvatar] = useState('🦄');
  const [favoriteAnimal, setFavoriteAnimal] = useState('Panda');
  const [favoriteColor, setFavoriteColor] = useState('Sky Blue');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignup && password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }
    if (!parentName || !childName) {
      setErrorMsg('Please fill in all required fields');
      return;
    }

    soundFX.playTeddyLaugh();

    const todayStr = new Date().toISOString().split('T')[0];

    const userProfile: ParentUser = {
      parentName,
      email,
      child: {
        name: childName,
        gender,
        age: Number(age),
        dateOfBirth: dob,
        avatar,
        favoriteAnimal,
        favoriteColor
      },
      stars: 0, // Reset new account stars = 0
      streakCount: 0, // Reset new account streak = 0
      lastLoginDate: todayStr,
      completedSessionIds: [],
      unlockedRewards: [],
      language: 'en'
    };

    onLoginSuccess(userProfile);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 z-10 relative pt-16 pb-8">
      {/* Container with top padding to ensure Panda mascot is 100% visible and unclipped */}
      <div className="w-full max-w-lg glass-card rounded-3xl p-6 sm:p-8 shadow-2xl relative border-4 border-white/90 mt-8">
        
        {/* Animated Panda Mascot at Top (Fully unclipped) */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 flex items-center justify-center bg-white p-2.5 rounded-full shadow-xl border-4 border-pastel-pink z-20">
          <MascotPanda size={75} />
        </div>

        {/* Header Title */}
        <div className="text-center mt-8 mb-6">
          <div className="flex items-center justify-center gap-2">
            <MascotMelon size={45} animate={false} />
            <h2 className="text-3xl font-bold bg-gradient-to-r from-bloom-green via-bloom-sky to-bloom-purple bg-clip-text text-transparent">
              KidBloom
            </h2>
          </div>
          <p className="text-sm font-semibold text-slate-500 mt-1">
            {isSignup ? "Parent Registration & Child Setup" : "Welcome Back, Parent!"}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-100 border border-rose-300 text-rose-700 text-sm rounded-xl text-center font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Parent Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-pastel-purple flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-pink-500 fill-pink-500" />
              Parent Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Parent Name *</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/90 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-emerald-400 outline-none"
                    placeholder="e.g. Sarah Johnson"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/90 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-emerald-400 outline-none"
                    placeholder="parent@email.com"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/90 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-emerald-400 outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {isSignup && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/90 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-emerald-400 outline-none"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Child Details */}
          {isSignup && (
            <div className="pt-2 space-y-3 border-t border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                Child Profile Setup
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Child's Name *</label>
                  <input
                    type="text"
                    required
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/90 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                    placeholder="e.g. Leo"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Age (3-10)</label>
                  <select
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white/90 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                  >
                    {[3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                      <option key={num} value={num}>{num} years</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Child Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/90 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-white/90 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                  >
                    <option value="boy">Boy 👦</option>
                    <option value="girl">Girl 👧</option>
                    <option value="prefer-not-to-say">Prefer not to say 🌟</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Submit Action */}
          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition btn-bubble mt-4"
          >
            {isSignup ? "Create Parent Account & Start 🎉" : "Log In to KidBloom ✨"}
          </button>

          {/* Switch Mode */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setIsSignup(!isSignup)}
              className="text-xs font-semibold text-slate-600 hover:text-emerald-700 underline"
            >
              {isSignup ? "Already registered? Log in here" : "Need to register? Create parent account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
