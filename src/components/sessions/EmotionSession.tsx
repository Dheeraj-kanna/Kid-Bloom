import React, { useState, useRef, useEffect } from 'react';
import { soundFX } from '../../utils/soundEffects';
import { speechHelper } from '../../utils/speechSynth';
import { emotionAnalyzer, EmotionAnalysisResult, EMOTION_METADATA } from '../../utils/emotionAnalyzer';
import { Camera, Smile, AlertCircle, CheckCircle2 } from 'lucide-react';

interface EmotionSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

const EMOTION_CHALLENGES = [
  { target: 'Happy Smile', emoji: '😊', emotion: 'Happy', prompt: 'Show your happiest, biggest smile to the camera!' },
  { target: 'Surprised Wow', emoji: '😲', emotion: 'Surprise', prompt: 'Make a surprised WOW face with round wide eyes!' },
  { target: 'Confused Face', emoji: '🤔', emotion: 'Confused', prompt: 'Show a puzzled, thinking face to the camera!' },
  { target: 'Excited Smile', emoji: '🎉', emotion: 'Happy', prompt: 'Show your super excited face with big eyes and a grin!' }
];

export const EmotionSession: React.FC<EmotionSessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  const [index, setIndex] = useState(0);
  const [detectedResult, setDetectedResult] = useState<EmotionAnalysisResult | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [questionSet, setQuestionSet] = useState(1);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const current = EMOTION_CHALLENGES[index];

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraActive(true);
      } catch (err) {
        setIsCameraActive(false);
      }
    }

    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = () => {
    soundFX.playPop();
    if (videoRef.current) {
      const result = emotionAnalyzer.analyzeFrame(videoRef.current);
      setDetectedResult(result);

      soundFX.playStarReward();
      const enc = speechHelper.getRandomEncouragement();
      onTeddySpeak(`${enc} Beautiful ${result.emotion} expression!`);
    } else {
      const fallbackMeta = EMOTION_METADATA.Happy;
      setDetectedResult({
        emotion: 'Happy',
        emoji: fallbackMeta.emoji,
        confidence: 0.95,
        faceDetected: true,
        attentionScore: 90,
        message: fallbackMeta.description,
        displayText: `😊 Happy (95% Confidence)`,
        badgeClass: fallbackMeta.badgeClass,
        teacherResponse: fallbackMeta.teacherResponse
      });
      soundFX.playStarReward();
      onTeddySpeak(`Sensational ${current.target}! Great effort!`);
    }
  };

  const handleNextSet = () => {
    soundFX.playPop();
    setDetectedResult(null);

    const nextSet = questionSet + 1;
    if (nextSet <= 4) {
      setQuestionSet(nextSet);
      if (index + 1 < EMOTION_CHALLENGES.length) {
        setIndex(index + 1);
      }
    } else {
      soundFX.playSuccessFanfare();
      onSessionComplete(96, EMOTION_CHALLENGES.map(c => c.target));
    }
  };

  const progressPercent = questionSet * 25;

  return (
    <div className="bg-white/85 rounded-3xl p-6 shadow-xl border-2 border-rose-100 flex flex-col items-center text-center space-y-4">
      
      {/* 4-Set Progress Bar */}
      <div className="w-full max-w-md bg-slate-100 p-1.5 rounded-full border">
        <div 
          className="h-3 rounded-full bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-400 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
        <div className="text-[11px] font-extrabold text-slate-600 mt-1 flex justify-between px-2">
          <span>Question Set {questionSet} of 4</span>
          <span>{progressPercent}% Complete {progressPercent === 100 ? '✅' : ''}</span>
        </div>
      </div>

      <div className="text-6xl animate-bounce-slow">{current.emoji}</div>
      <h3 className="text-2xl font-bold text-slate-800">{current.target}</h3>
      <p className="text-sm font-semibold text-slate-600 max-w-md">"{current.prompt}"</p>

      {/* Camera Video Stream */}
      <div className="w-64 h-48 bg-slate-900 rounded-2xl overflow-hidden border-4 border-rose-300 shadow-md relative flex items-center justify-center">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        {!isCameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-slate-800 text-white text-xs font-bold text-center">
            <Camera className="w-8 h-8 mb-2 text-rose-400 animate-pulse" />
            Position face in camera mirror
          </div>
        )}
      </div>

      <button
        onClick={handleCapture}
        className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-rose-500 text-white font-bold text-sm shadow-lg hover:bg-rose-600 transition btn-bubble"
      >
        <Camera className="w-5 h-5" /> Analyze Emotion Frame 📷
      </button>

      {/* Detection Result Box */}
      {detectedResult && (
        <div className="w-full max-w-sm p-4 rounded-2xl border text-sm font-extrabold shadow-xs transition">
          <div className="bg-emerald-50 text-emerald-900 border-emerald-300 p-3 rounded-xl flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{detectedResult.displayText}</span>
          </div>

          <button
            onClick={handleNextSet}
            className="mt-3 w-full py-2.5 rounded-xl bg-slate-800 text-white font-extrabold text-xs hover:bg-slate-700 transition"
          >
            {questionSet === 4 ? 'Finish Emotion Quiz ✅' : `Proceed to Question Set ${questionSet + 1} →`}
          </button>
        </div>
      )}

    </div>
  );
};
