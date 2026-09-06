import React, { useEffect, useState } from 'react';
import { MascotTeddy } from './MascotTeddy';
import { MascotMelon } from './MascotMelon';
import { soundFX } from '../utils/soundEffects';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    // Play instrumental ambient tune
    soundFX.playBackgroundInstrumentalLoop();

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          soundFX.playTeddyLaugh();
          setTimeout(() => {
            onComplete();
          }, 600);
          return 100;
        }
        return prev + 2.5; // ~4 seconds total
      });
    }, 100);

    return () => clearInterval(interval);
  }, [onComplete]);

  const toggleSound = () => {
    const muted = soundFX.toggleMute();
    setIsMuted(muted);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-pastel-pink via-pastel-yellow to-pastel-blue text-slate-800 p-6 overflow-hidden select-none">
      {/* Audio Sound Toggle */}
      <button
        onClick={toggleSound}
        className="absolute top-6 right-6 p-3 rounded-full bg-white/80 backdrop-blur shadow-md hover:scale-110 transition flex items-center gap-2 text-pastel-purple font-semibold"
      >
        {isMuted ? <VolumeX className="w-6 h-6 text-rose-500" /> : <Volume2 className="w-6 h-6 text-emerald-600 animate-bounce" />}
        <span className="text-sm hidden sm:inline">{isMuted ? 'Muted' : 'Music On'}</span>
      </button>

      {/* Floating Sparkles & Candies */}
      <div className="absolute top-12 left-12 text-4xl animate-bounce-slow">🍭</div>
      <div className="absolute bottom-16 right-16 text-4xl animate-bounce-slow" style={{ animationDelay: '1s' }}>🍬</div>
      <div className="absolute top-1/4 right-20 text-5xl animate-pulse">🌈</div>

      {/* Header Logo */}
      <div className="flex items-center gap-3 mb-6 animate-bounce-slow">
        <MascotMelon size={70} />
        <h1 className="text-4xl sm:text-5xl font-bold tracking-wide bg-gradient-to-r from-bloom-green via-bloom-sky to-bloom-purple bg-clip-text text-transparent drop-shadow-sm">
          KidBloom
        </h1>
      </div>

      {/* Dancing Teddy Mascot */}
      <div className="my-4">
        <MascotTeddy isDancing={true} isSpeaking={true} size={170} />
      </div>

      {/* Title & Tagline */}
      <div className="text-center max-w-md my-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 flex items-center justify-center gap-2">
          <span>Welcome to KidBloom</span>
          <Sparkles className="w-6 h-6 text-amber-400 fill-amber-400 animate-spin-slow" />
        </h2>
        <p className="text-slate-600 mt-1 font-medium text-base">
          A magical world of fun learning & bright smiles!
        </p>
      </div>

      {/* Chunky Progress Bar */}
      <div className="w-full max-w-xs sm:max-w-md bg-white/80 p-2 rounded-full shadow-lg border-2 border-white mt-4 relative">
        <div
          className="h-5 rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-pink-500 transition-all duration-200 relative overflow-hidden"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute inset-0 bg-white/30 animate-pulse" />
        </div>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-700">
          {Math.round(progress)}%
        </span>
      </div>

      {/* Skip Button */}
      <button
        onClick={() => {
          soundFX.playTeddyLaugh();
          onComplete();
        }}
        className="mt-6 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800 underline decoration-dotted transition"
      >
        Enter App Now →
      </button>
    </div>
  );
};
