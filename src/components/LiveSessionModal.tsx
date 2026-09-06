import React, { useRef, useEffect, useState } from 'react';
import { ParentUser, SessionCategory } from '../types';
import { MascotTeddy } from './MascotTeddy';
import { MascotMelon } from './MascotMelon';
import { emotionAnalyzer, EmotionAnalysisResult, EMOTION_METADATA, Core10EmotionType } from '../utils/emotionAnalyzer';
import { speechHelper } from '../utils/speechSynth';
import { soundFX } from '../utils/soundEffects';
import { t } from '../utils/language';
import { Camera, Volume2, X, Sparkles, Activity } from 'lucide-react';

// Import session components
import { PronunciationSession } from './sessions/PronunciationSession';
import { AlphabetSession } from './sessions/AlphabetSession';
import { ListeningSession } from './sessions/ListeningSession';
import { StoriesSession } from './sessions/StoriesSession';
import { GoodHabitsSession } from './sessions/GoodHabitsSession';
import { AnimalSession } from './sessions/AnimalSession';
import { EmotionSession } from './sessions/EmotionSession';
import { ObjectSession } from './sessions/ObjectSession';
import { MemorySession } from './sessions/MemorySession';
import { ColorSession } from './sessions/ColorSession';
import { ShapeSession } from './sessions/ShapeSession';
import { CountingSession } from './sessions/CountingSession';
import { RelaxSession } from './sessions/RelaxSession';

interface LiveSessionModalProps {
  user: ParentUser;
  category: SessionCategory;
  onClose: () => void;
  onCompleteSession: (score: number, words: string[], emotions: Record<string, number>) => void;
}

const THEME_BACKGROUNDS: Record<SessionCategory, string> = {
  pronunciation: 'from-pink-100 via-rose-100 to-amber-100',
  alphabet: 'from-purple-100 via-indigo-100 to-sky-100',
  listening: 'from-sky-100 via-cyan-100 to-emerald-100',
  'bedtime-stories': 'from-emerald-100 via-teal-100 to-indigo-100',
  'good-habits': 'from-amber-100 via-yellow-100 to-emerald-100',
  'animal-recognition': 'from-amber-100 via-orange-100 to-red-100',
  'emotion-recognition': 'from-pink-100 via-rose-100 to-purple-100',
  'object-recognition': 'from-cyan-100 via-blue-100 to-indigo-100',
  'memory-games': 'from-yellow-100 via-amber-100 to-orange-100',
  'color-recognition': 'from-red-100 via-pink-100 to-purple-100',
  'shape-recognition': 'from-indigo-100 via-purple-100 to-slate-200',
  counting: 'from-emerald-100 via-teal-100 to-green-100',
  relax: 'from-emerald-100 via-teal-100 to-cyan-100'
};

export const LiveSessionModal: React.FC<LiveSessionModalProps> = ({
  user,
  category,
  onClose,
  onCompleteSession
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<any>(null);
  const lastEmotionSpeechTimeRef = useRef<number>(0);
  const lastEmotionRef = useRef<Core10EmotionType | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [isTeddySpeaking, setIsTeddySpeaking] = useState(false);
  const [teddySpeechText, setTeddySpeechText] = useState(`Welcome ${user.child.name}! Let's start our fun activity!`);
  const [emotionState, setEmotionState] = useState<EmotionAnalysisResult>({
    emotion: 'Happy',
    emoji: '😊',
    confidence: 0.95,
    faceDetected: true,
    attentionScore: 95,
    message: 'Child is cheerful and participating!',
    displayText: '😊 Happy',
    badgeClass: EMOTION_METADATA.Happy.badgeClass,
    teacherResponse: EMOTION_METADATA.Happy.teacherResponse
  });

  const [emotionCounts, setEmotionCounts] = useState<Record<string, number>>({});

  // Cleanup Function
  const emergencyCleanup = () => {
    speechHelper.stop();

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    emotionAnalyzer.resetBuffer();
  };

  // GOAL 1: Automatically ask camera permission for EVERY learning session
  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, frameRate: 15 },
          audio: false
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
          setCameraActive(true);
        }
      } catch (err) {
        setCameraActive(false);
      }
    }

    setupCamera();

    // Greet child
    handleTeddySpeak(`Hello ${user.child.name}! Let's have a wonderful session today!`);

    return () => {
      emergencyCleanup();
    };
  }, []);

  // Continuous Real-Time Emotion Detection Loop across all sessions
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      if (videoRef.current) {
        const result = emotionAnalyzer.analyzeFrame(videoRef.current);
        setEmotionState(result);

        setEmotionCounts(prev => ({
          ...prev,
          [result.emotion]: (prev[result.emotion] || 0) + 1
        }));

        // Dynamic Emotion-Aware Teacher Responses (Sad, Tired, Sleepy, Happy, Confused)
        const now = Date.now();
        const timeSinceLastSpeech = now - lastEmotionSpeechTimeRef.current;

        if (
          result.teacherResponse &&
          (result.emotion !== lastEmotionRef.current || timeSinceLastSpeech > 18000)
        ) {
          lastEmotionRef.current = result.emotion;
          lastEmotionSpeechTimeRef.current = now;

          // Only speak if emotion is significant (Sad, Tired, Sleepy, Confused, or Happy)
          if (['Sad', 'Tired', 'Sleepy', 'Confused'].includes(result.emotion)) {
            handleTeddySpeak(result.teacherResponse);
          }
        }
      }
    }, 1500);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleTeddySpeak = (text: string) => {
    setTeddySpeechText(text);
    speechHelper.speak(text, (speaking) => {
      setIsTeddySpeaking(speaking);
    }, user.language);
  };

  const handleCloseSession = () => {
    emergencyCleanup();
    onClose();
  };

  const handleFinish = (score: number, words: string[]) => {
    emergencyCleanup();
    handleTeddySpeak(`Super star job ${user.child.name}! You earned stars today!`);
    onCompleteSession(score, words, emotionCounts);
  };

  const themeBg = THEME_BACKGROUNDS[category] || 'from-pastel-cream via-white to-pastel-blue';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/80 backdrop-blur-md select-none overflow-y-auto">
      <div className={`w-full max-w-5xl bg-gradient-to-b ${themeBg} rounded-3xl border-4 border-white/90 shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh]`}>
        
        {/* Top Header Controls */}
        <div className="px-4 py-3 bg-slate-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MascotMelon size={36} animate={false} />
            <div>
              <h2 className="text-base font-bold text-emerald-400 capitalize">
                KidBloom Session • {t(category, user.language)}
              </h2>
              <p className="text-[11px] font-semibold text-slate-300">
                Child: <span className="text-amber-300 font-bold">{user.child.name}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* GOAL 1: Colored Emotion Badge */}
            <div className={`flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold shadow-sm border ${emotionState.badgeClass}`}>
              <Activity className="w-4 h-4 animate-pulse" />
              <span>{emotionState.emoji}</span>
              <span>{emotionState.emotion}</span>
            </div>

            <button
              onClick={handleCloseSession}
              className="p-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white transition shadow-sm"
              title={t('endSession', user.language)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Content Grid: Live Webcam Preview Left, Activity Right */}
        <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-y-auto">
          
          {/* LEFT: Live Webcam Preview & Live Emotion Detector Box */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="relative rounded-3xl overflow-hidden border-4 border-white shadow-lg bg-slate-900 aspect-video lg:aspect-auto lg:h-56 flex items-center justify-center">
              <video
                ref={videoRef}
                className="w-full h-full object-cover transform -scale-x-100"
                playsInline
                muted
                autoPlay
              />

              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-slate-800 text-white">
                  <Camera className="w-9 h-9 text-emerald-400 animate-bounce mb-2" />
                  <span className="text-xs font-bold">Emotion Detector Active</span>
                  <span className="text-[10px] text-slate-400 mt-1">Camera permission requested</span>
                </div>
              )}

              {/* Emotion Overlay Badge */}
              <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-md border ${emotionState.badgeClass}`}>
                <span>{emotionState.emoji}</span>
                <span>{emotionState.emotion}</span>
              </div>
            </div>

            {/* AI Teacher Emotion Observation Card */}
            <div className="p-3.5 rounded-2xl bg-white/90 border border-slate-200 shadow-sm flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                <Sparkles className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <h4 className="text-xs font-bold text-slate-800">{t('aiObservation', user.language)}</h4>
                <p className="text-xs font-medium text-slate-600 mt-0.5">{emotionState.message}</p>
              </div>
            </div>
          </div>

          {/* RIGHT: AI Teddy Teacher & Activity Component */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            
            {/* AI Teddy Teacher Banner */}
            <div className="p-4 rounded-3xl bg-white/80 border-2 border-white shadow-md flex items-center gap-4">
              <MascotTeddy
                isSpeaking={isTeddySpeaking}
                isDancing={false}
                size={85}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                    AI Teddy Teacher
                  </span>
                  <button
                    onClick={() => handleTeddySpeak(teddySpeechText)}
                    className="p-1 rounded-full bg-white/80 hover:bg-white text-slate-700 transition"
                    title="Repeat speech"
                  >
                    <Volume2 className="w-4 h-4 text-emerald-600" />
                  </button>
                </div>
                <p className="text-sm font-bold text-slate-800 leading-snug">
                  "{teddySpeechText}"
                </p>
              </div>
            </div>

            {/* Dynamic Activity Module Renderer */}
            <div className="flex-1">
              {category === 'pronunciation' && <PronunciationSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'alphabet' && <AlphabetSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'listening' && <ListeningSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'bedtime-stories' && <StoriesSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'good-habits' && <GoodHabitsSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'animal-recognition' && <AnimalSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'emotion-recognition' && <EmotionSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'object-recognition' && <ObjectSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'memory-games' && <MemorySession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'color-recognition' && <ColorSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'shape-recognition' && <ShapeSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'counting' && <CountingSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
              {category === 'relax' && <RelaxSession onSessionComplete={handleFinish} onTeddySpeak={handleTeddySpeak} />}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
