import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { SessionReport, ParentUser } from '../types';
import { MascotMelon } from './MascotMelon';
import { MascotPanda } from './MascotPanda';
import { soundFX } from '../utils/soundEffects';
import { speechHelper } from '../utils/speechSynth';
import { getSystemDateAndDay } from '../utils/language';
import { Star, Download, CheckCircle2, AlertCircle, Award, Sparkles, Heart, X, Printer, Play, Maximize } from 'lucide-react';

interface SessionReportModalProps {
  report: SessionReport;
  user: ParentUser;
  onClose: () => void;
}

// Section 1 mod3.txt Exact GIF Mappings
const EXACT_GIF_MAP: Record<string, string> = {
  pronunciation: '/gif_1.mp4',
  alphabet: '/gif_2.mp4',
  'animal-recognition': '/gif_3.mp4',
  'bedtime-stories': '/gif_4.mp4',
  'good-habits': '/gif_5.mp4',
  counting: '/gif_6.mp4',
  'shape-recognition': '/gif_7.mp4',
  'speech-sound': '/gif_8.mp4',
  listening: '/gif_8.mp4',
  relax: '/gif_4.mp4'
};

const ALL_GIF_FILES = [
  '/gif_1.mp4', '/gif_2.mp4', '/gif_3.mp4', '/gif_4.mp4',
  '/gif_5.mp4', '/gif_6.mp4', '/gif_7.mp4', '/gif_8.mp4'
];

export const SessionReportModal: React.FC<SessionReportModalProps> = ({
  report,
  user,
  onClose
}) => {
  const [isGifFullscreen, setIsGifFullscreen] = useState(false);
  const sessionKey = (report.sessionId || '').toLowerCase();
  
  // Get system date and day name (Requirement 7: Day must match actual system date!)
  const dateInfo = getSystemDateAndDay();

  // Unique GIF Reward selection per mod3.txt
  let videoSrc = EXACT_GIF_MAP[report.sessionId] || EXACT_GIF_MAP[sessionKey];

  if (!videoSrc) {
    let lastUsed = '';
    try {
      lastUsed = localStorage.getItem('kidbloom_last_gif') || '';
    } catch (e) {}

    // Randomly pick one GIF avoiding consecutive repeat
    const candidates = ALL_GIF_FILES.filter(g => g !== lastUsed);
    videoSrc = candidates[Math.floor(Math.random() * candidates.length)] || '/gif_1.mp4';
  }

  try {
    localStorage.setItem('kidbloom_last_gif', videoSrc);
  } catch (e) {}

  useEffect(() => {
    // 1. Play victory fanfare celebration sound
    soundFX.playSuccessFanfare();

    // 2. Trigger confetti explosion
    confetti({
      particleCount: 160,
      spread: 100,
      origin: { y: 0.4 }
    });

    // 3. Sweet female AI voice congratulating the child out loud
    const rewardPhrase = speechHelper.getRandomRewardPhrase();
    speechHelper.speak(`${rewardPhrase} Outstanding job completing ${report.sessionTitle}!`, undefined, user.language);
  }, []);

  const handlePrint = () => {
    soundFX.playPop();
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/85 backdrop-blur-md select-none overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-pastel-pink relative overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Top Header */}
        <div className="flex items-center justify-between border-b pb-4 border-slate-100">
          <div className="flex items-center gap-3">
            <MascotMelon size={50} animate={true} />
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-bloom-green via-bloom-sky to-bloom-purple bg-clip-text text-transparent">
                Congratulations! 🎉
              </h2>
              <p className="text-xs font-bold text-slate-500">
                Child: <span className="text-slate-800">{user.child.name}</span> • <span className="text-purple-700">{dateInfo.fullDisplay}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={handlePrint}
              className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
              title="Print / Save PDF"
            >
              <Printer className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="py-4 space-y-5 overflow-y-auto">
          
          {/* Requirement 1: UNIQUE GIF REWARD FOR EVERY SESSION - UNCROPPED (object-contain) & FULLSCREEN CAPABLE */}
          <div 
            onClick={() => setIsGifFullscreen(true)}
            className="relative rounded-3xl overflow-hidden border-4 border-amber-300 shadow-xl bg-slate-950 min-h-[220px] max-h-72 flex items-center justify-center cursor-pointer group"
            title="Click to view GIF in Fullscreen"
          >
            <video
              src={videoSrc}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-contain max-h-72 bg-slate-950"
            />
            {/* Animated Stars & Trophy Overlay */}
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-amber-400/90 text-amber-950 font-extrabold text-xs px-3 py-1 rounded-full shadow-md backdrop-blur-xs">
              <Star className="w-4 h-4 fill-amber-950 star-shine" />
              <span>Reward Animation ({videoSrc.replace('/', '')})</span>
            </div>

            {/* Fullscreen Expand Button Overlay */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsGifFullscreen(true);
              }}
              className="absolute bottom-3 right-3 px-3.5 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-amber-300 font-extrabold text-xs border border-amber-400/50 shadow-lg flex items-center gap-1.5 backdrop-blur-sm transition transform group-hover:scale-105"
            >
              <Maximize className="w-3.5 h-3.5 text-amber-400" />
              <span>Fullscreen ⛶</span>
            </button>
          </div>

          {/* DEDICATED FULLSCREEN GIF OVERLAY */}
          {isGifFullscreen && (
            <div 
              className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 select-none"
              onClick={() => setIsGifFullscreen(false)}
            >
              <div 
                className="relative w-full max-w-5xl h-full max-h-[90vh] flex flex-col items-center justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setIsGifFullscreen(false)}
                  className="absolute top-4 right-4 z-20 px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-xl transition btn-bubble"
                >
                  <X className="w-4 h-4" /> Close Fullscreen
                </button>

                <div className="w-full h-full flex items-center justify-center p-2">
                  <video
                    src={videoSrc}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full max-h-[85vh] object-contain rounded-2xl border-4 border-amber-400 shadow-2xl bg-black"
                  />
                </div>

                <div className="mt-3 flex items-center gap-2 bg-amber-400 text-slate-950 font-black text-sm px-5 py-2 rounded-full shadow-lg">
                  <Star className="w-5 h-5 fill-slate-950 star-shine" />
                  <span>Full Screen Reward GIF ({videoSrc.replace('/', '')})</span>
                </div>
              </div>
            </div>
          )}

          {/* Banner Stars & Score */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-100 to-pink-100 border border-amber-200 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1 text-amber-900 font-bold text-lg">
                <Award className="w-6 h-6 text-amber-600" />
                Session Completed: {report.sessionTitle}
              </div>
              <p className="text-xs font-semibold text-amber-800 mt-0.5">
                Outstanding participation & positive reinforcement!
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-amber-400 text-slate-900 font-extrabold text-lg px-4 py-2 rounded-2xl shadow-sm">
              <Star className="w-6 h-6 fill-slate-900 star-shine" />
              <span>+{report.starsEarned} Stars</span>
            </div>
          </div>

          {/* Metric Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-center">
              <span className="text-xs font-bold text-emerald-800 uppercase block">Pronunciation</span>
              <span className="text-2xl font-extrabold text-emerald-600">95%</span>
            </div>
            <div className="p-3 bg-sky-50 rounded-2xl border border-sky-200 text-center">
              <span className="text-xs font-bold text-sky-800 uppercase block">Listening</span>
              <span className="text-2xl font-extrabold text-sky-600">{report.listeningScorePercent}%</span>
            </div>
            <div className="p-3 bg-purple-50 rounded-2xl border border-purple-200 text-center">
              <span className="text-xs font-bold text-purple-800 uppercase block">Attention</span>
              <span className="text-2xl font-extrabold text-purple-600">{report.attentionLevelPercent}%</span>
            </div>
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-center">
              <span className="text-xs font-bold text-amber-800 uppercase block">Primary Mood</span>
              <span className="text-xl font-extrabold text-amber-600">{report.primaryEmotion} 😊</span>
            </div>
          </div>

          {/* Words Practiced */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Words & Concepts Practiced
            </h4>
            <div className="flex flex-wrap gap-2">
              {report.wordsPracticed.map((word, i) => (
                <span key={i} className="px-3 py-1 bg-white border border-slate-300 rounded-full font-bold text-xs text-slate-800 shadow-xs flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {word}
                </span>
              ))}
            </div>
          </div>

          {/* AI Guidance Suggestions */}
          <div className="p-4 bg-gradient-to-r from-pastel-pink to-pastel-purple rounded-2xl border border-pink-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-600" />
              AI Teacher Feedback & Suggestions
            </h4>
            <ul className="space-y-1.5 text-xs font-medium text-slate-800">
              {report.aiSuggestions.map((sug, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-purple-600">•</span>
                  <span>{sug}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between print:hidden">
          <MascotPanda size={40} />
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-base shadow-md hover:scale-105 transition btn-bubble"
          >
            Continue Learning Journey 🎉
          </button>
        </div>

      </div>
    </div>
  );
};


