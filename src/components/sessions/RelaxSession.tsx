import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { soundFX } from '../../utils/soundEffects';
import { speechHelper } from '../../utils/speechSynth';
import { Play, Pause, RotateCcw, Maximize, Volume2, VolumeX, CheckCircle2, Sparkles, Star, Award, Heart } from 'lucide-react';

interface RelaxSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

const RELAX_VIDEOS = [
  {
    id: 'hxOApe1P9dM',
    title: 'Relaxation Video 1: Calming Mindful Break 🌊',
    url: 'https://www.youtube-nocookie.com/embed/hxOApe1P9dM?enablejsapi=1&rel=0&autoplay=1',
    description: 'Gentle calming music & soothing nature visuals for children.'
  },
  {
    id: 'e_04ZrNroTo',
    title: 'Relaxation Video 2: Deep Breathing & Peace 🍃',
    url: 'https://www.youtube-nocookie.com/embed/e_04ZrNroTo?enablejsapi=1&rel=0&autoplay=1',
    description: 'Relaxing rhythms & breathing exercises to recharge.'
  },
  {
    id: 'iUPw_GQGjT8',
    title: 'Relaxation Video 3: Peaceful Quiet Time 🕊️',
    url: 'https://www.youtube-nocookie.com/embed/iUPw_GQGjT8?enablejsapi=1&rel=0&autoplay=1',
    description: 'Calming sounds to help kids feel calm, balanced, and happy.'
  }
];

export const RelaxSession: React.FC<RelaxSessionProps> = ({
  onSessionComplete,
  onTeddySpeak
}) => {
  // Read video index from localStorage (1st -> Video 1, 2nd -> Video 2, 3rd -> Video 3, then cycles continuous)
  const [videoIndex, setVideoIndex] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('kidbloom_relax_video_index');
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        return isNaN(parsed) ? 0 : parsed % RELAX_VIDEOS.length;
      }
    } catch (e) {}
    return 0;
  });

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const currentVideo = RELAX_VIDEOS[videoIndex];

  useEffect(() => {
    // Speak AI encouragement on mount per mod4.txt
    onTeddySpeak("Welcome to Relax Time! Sit back, take a calm breath, and enjoy this soothing video.");
  }, []);

  const handleFinishVideo = () => {
    if (isCompleted) return;
    setIsCompleted(true);

    // 1. Play victory fanfare
    soundFX.playSuccessFanfare();

    // 2. Trigger Confetti Animation
    confetti({
      particleCount: 160,
      spread: 100,
      origin: { y: 0.4 }
    });

    // 3. Increment and save video index for next cycle (1 -> 2 -> 3 -> 1)
    const nextIdx = (videoIndex + 1) % RELAX_VIDEOS.length;
    try {
      localStorage.setItem('kidbloom_relax_video_index', nextIdx.toString());
    } catch (e) {}

    // 4. AI says exact phrase from mod4.txt:
    // "Wonderful! You took a relaxing break. Now you're ready for another fun learning adventure!"
    const completionMessage = "Wonderful! You took a relaxing break. Now you're ready for another fun learning adventure!";
    onTeddySpeak(completionMessage);

    // 5. Automatically return to Core Therapy Dashboard
    setTimeout(() => {
      onSessionComplete(100, ['Mindfulness Relax', 'Calming Break', currentVideo.title]);
    }, 4500);
  };

  const toggleFullscreen = () => {
    soundFX.playPop();
    if (containerRef.current) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const handleReplay = () => {
    soundFX.playPop();
    // Force iframe refresh
    setIsPlaying(false);
    setTimeout(() => setIsPlaying(true), 100);
  };

  return (
    <div className="bg-white/90 rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-emerald-100 flex flex-col items-center text-center space-y-5 max-w-4xl mx-auto">
      
      {/* Module Title Header */}
      <div className="flex items-center justify-between w-full border-b pb-3 border-slate-100">
        <div className="flex items-center gap-2">
          <span className="text-3xl p-2 bg-emerald-100 rounded-2xl">🧘</span>
          <div className="text-left">
            <h2 className="text-2xl font-extrabold text-slate-800">
              Relax & Recharge Break
            </h2>
            <p className="text-xs font-semibold text-emerald-700">
              Video {videoIndex + 1} of 3 • Mindful Calming Time
            </p>
          </div>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs flex items-center gap-1 shadow-xs">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400 star-shine" />
          <span>+5 Stars Reward</span>
        </div>
      </div>

      {/* Embedded Safe YouTube Player (mod4.txt) */}
      <div
        ref={containerRef}
        className="w-full relative rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800 bg-slate-950 aspect-video flex items-center justify-center group"
      >
        {isPlaying ? (
          <iframe
            src={`${currentVideo.url}&controls=1&modestbranding=1`}
            title={currentVideo.title}
            className="w-full h-full rounded-2xl border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-white space-y-3">
            <Pause className="w-16 h-16 text-amber-400" />
            <p className="text-sm font-bold">Video Paused</p>
          </div>
        )}

        {/* Video Overlays */}
        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur px-3 py-1.5 rounded-full text-xs font-bold text-emerald-300 border border-slate-700 shadow-md">
          {currentVideo.title}
        </div>
      </div>

      {/* Custom Child-Friendly Video Controls */}
      <div className="w-full bg-slate-100 p-3 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-800 font-extrabold text-xs shadow-xs border border-slate-300 flex items-center gap-1.5 transition"
          >
            {isPlaying ? <Pause className="w-4 h-4 text-rose-500" /> : <Play className="w-4 h-4 text-emerald-600" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            onClick={handleReplay}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-800 font-extrabold text-xs shadow-xs border border-slate-300 flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-4 h-4 text-purple-600" />
            <span>Replay</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 rounded-xl bg-white hover:bg-slate-200 text-slate-800 font-extrabold text-xs shadow-xs border border-slate-300 transition"
            title="Toggle Mute"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-white hover:bg-slate-200 text-slate-800 font-extrabold text-xs shadow-xs border border-slate-300 transition"
            title="Fullscreen"
          >
            <Maximize className="w-4 h-4 text-sky-600" />
          </button>
        </div>
      </div>

      {/* Completion Banner / Finish Button */}
      {isCompleted ? (
        <div className="w-full p-5 bg-gradient-to-r from-emerald-100 via-teal-100 to-amber-100 rounded-3xl border-2 border-emerald-300 space-y-2 animate-bounce-slow">
          <div className="text-2xl font-extrabold text-emerald-900 flex items-center justify-center gap-2">
            <Award className="w-7 h-7 text-amber-500" /> ⭐ Great Job! +5 Stars Earned! 🎉
          </div>
          <p className="text-xs font-bold text-emerald-800">
            "Wonderful! You took a relaxing break. Returning to Core Therapy..."
          </p>
        </div>
      ) : (
        <div className="pt-2">
          <button
            onClick={handleFinishVideo}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-base shadow-xl hover:scale-105 transition btn-bubble flex items-center gap-2"
          >
            <CheckCircle2 className="w-6 h-6 text-white" /> Complete Relax Break 🎉 (+5 Stars)
          </button>
        </div>
      )}

    </div>
  );
};
