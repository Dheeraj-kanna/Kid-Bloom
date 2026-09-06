import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, AlertCircle, CheckCircle2, XCircle, Sparkles, RefreshCw } from 'lucide-react';
import { calculateSemanticSimilarity, SemanticMatchResult } from '../utils/semanticMatcher';
import { soundFX } from '../utils/soundEffects';
import { SupportedLanguage } from '../types';
import { LANGUAGES } from '../utils/language';

interface LiveSpeechValidatorProps {
  expectedAnswer: string | string[];
  onValidationComplete?: (result: SemanticMatchResult) => void;
  onTeddySpeak?: (text: string) => void;
  language?: SupportedLanguage;
  autoStart?: boolean;
}

export type MicState = 'idle' | 'listening' | 'recognizing' | 'finished' | 'error';

export const LiveSpeechValidator: React.FC<LiveSpeechValidatorProps> = ({
  expectedAnswer,
  onValidationComplete,
  onTeddySpeak,
  language = 'en',
  autoStart = false
}) => {
  const [micState, setMicState] = useState<MicState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [matchResult, setMatchResult] = useState<SemanticMatchResult | null>(null);
  const [isWaveformActive, setIsWaveformActive] = useState<boolean>(false);

  const recognitionRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const primaryTarget = Array.isArray(expectedAnswer) ? expectedAnswer[0] : expectedAnswer;

  // Cleanup audio & speech resources
  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
      recognitionRef.current = null;
    }

    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }

    setIsWaveformActive(false);
  };

  useEffect(() => {
    if (autoStart) {
      startListening();
    }
    return () => {
      stopListening();
    };
  }, [expectedAnswer]);

  // Audio Waveform Visualization Loop
  const startAudioWaveform = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      setIsWaveformActive(true);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const draw = () => {
        if (!canvasRef.current || !analyserRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        analyserRef.current.getByteFrequencyData(dataArray);

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const barWidth = (canvas.width / bufferLength) * 2;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * canvas.height;
          const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
          gradient.addColorStop(0, '#10b981');
          gradient.addColorStop(1, '#f59e0b');

          ctx.fillStyle = gradient;
          ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);

          x += barWidth;
        }

        animFrameRef.current = requestAnimationFrame(draw);
      };

      draw();
    } catch (err: any) {
      console.warn("Waveform visualization fallback:", err);
    }
  };

  // Google Assistant style speech recognition initializer
  const startListening = () => {
    stopListening();
    setErrorMessage(null);
    setLiveTranscript('');
    setMatchResult(null);
    setMicState('listening');

    soundFX.playPop();

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicState('error');
      setErrorMessage("Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      const speechLangTag = LANGUAGES.find(l => l.code === language)?.speechLang || 'en-US';
      recognition.lang = speechLangTag;

      recognition.onstart = () => {
        setMicState('listening');
        startAudioWaveform();
      };

      // Word-by-Word Live Transcription & Updates while speaking!
      recognition.onresult = (event: any) => {
        setMicState('recognizing');

        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += text;
          } else {
            interim += text;
          }
        }

        const currentSpoken = final || interim;
        setLiveTranscript(currentSpoken);

        // Evaluate semantic similarity in real time
        if (currentSpoken.trim().length > 0) {
          const evalResult = calculateSemanticSimilarity(currentSpoken, expectedAnswer, 0.80);
          
          if (evalResult.isMatch) {
            // Immediate match found! Stop recognition and announce success
            stopListening();
            setMicState('finished');
            setMatchResult(evalResult);
            soundFX.playStarReward();

            if (onTeddySpeak) {
              onTeddySpeak(`✅ Excellent! Perfect answer! You said ${primaryTarget}!`);
            }

            if (onValidationComplete) {
              onValidationComplete(evalResult);
            }
          }
        }
      };

      recognition.onerror = (event: any) => {
        stopListening();
        setMicState('error');

        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          setErrorMessage("Microphone permission denied. Please click the mic lock icon in your browser address bar to allow microphone access.");
        } else if (event.error === 'no-speech') {
          setErrorMessage("No speech detected. Please speak clearly into your microphone.");
        } else if (event.error === 'network') {
          setErrorMessage("Network connection unavailable for speech recognition.");
        } else {
          setErrorMessage(`Microphone error (${event.error}). Please try again.`);
        }
      };

      recognition.onend = () => {
        // If ended without match, perform final strict check on accumulated live transcript
        setLiveTranscript(prev => {
          if (prev && prev.trim().length > 0) {
            const finalEval = calculateSemanticSimilarity(prev, expectedAnswer, 0.80);
            setMatchResult(finalEval);
            setMicState('finished');

            if (finalEval.isMatch) {
              soundFX.playStarReward();
              if (onTeddySpeak) {
                onTeddySpeak(`✅ Excellent! Great job!`);
              }
            } else {
              soundFX.playPop();
              if (onTeddySpeak) {
                onTeddySpeak(`❌ That's not quite right. Expected answer is ${primaryTarget}. Let's try again!`);
              }
            }

            if (onValidationComplete) {
              onValidationComplete(finalEval);
            }
          } else {
            setMicState('idle');
          }
          return prev;
        });

        stopListening();
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      stopListening();
      setMicState('error');
      setErrorMessage("Could not access microphone. Please check your browser microphone settings.");
    }
  };

  const handleManualDone = () => {
    if (liveTranscript.trim().length > 0) {
      stopListening();
      const finalEval = calculateSemanticSimilarity(liveTranscript, expectedAnswer, 0.80);
      setMatchResult(finalEval);
      setMicState('finished');

      if (finalEval.isMatch) {
        soundFX.playStarReward();
        if (onTeddySpeak) {
          onTeddySpeak(`✅ Excellent! Great job!`);
        }
      } else {
        soundFX.playPop();
        if (onTeddySpeak) {
          onTeddySpeak(`❌ That's not correct. Expected Answer: ${primaryTarget}. Let's try again!`);
        }
      }

      if (onValidationComplete) {
        onValidationComplete(finalEval);
      }
    }
  };

  const spokenWords = liveTranscript.split(/\s+/).filter(Boolean);

  return (
    <div className="w-full max-w-lg bg-slate-900/90 text-white rounded-3xl p-5 border-2 border-emerald-400/40 shadow-2xl flex flex-col items-center text-center space-y-4">
      
      {/* Header Badge */}
      <div className="flex items-center justify-between w-full px-2">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${
            micState === 'listening' || micState === 'recognizing'
              ? 'bg-emerald-400 animate-ping'
              : micState === 'finished'
              ? 'bg-sky-400'
              : micState === 'error'
              ? 'bg-rose-500'
              : 'bg-slate-400'
          }`} />
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
            AI Speech Assistant • {
              micState === 'listening' ? 'Listening...' :
              micState === 'recognizing' ? 'Recognizing Speech...' :
              micState === 'finished' ? 'Finished' :
              micState === 'error' ? 'Microphone Alert' : 'Tap Mic to Speak'
            }
          </span>
        </div>

        <span className="text-[11px] font-bold text-amber-300 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20">
          Strict Target: {primaryTarget}
        </span>
      </div>

      {/* Mic Action Button & Waveform Canvas */}
      <div className="flex flex-col items-center justify-center space-y-3 my-1">
        <div className="relative">
          <button
            onClick={micState === 'listening' || micState === 'recognizing' ? handleManualDone : startListening}
            className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition transform active:scale-90 ${
              micState === 'listening' || micState === 'recognizing'
                ? 'bg-gradient-to-r from-rose-500 to-pink-600 animate-pulse ring-8 ring-rose-500/30'
                : micState === 'finished'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:scale-105'
                : 'bg-gradient-to-r from-emerald-400 to-sky-500 hover:scale-105'
            }`}
            title="Click to speak"
          >
            {micState === 'listening' || micState === 'recognizing' ? (
              <Mic className="w-10 h-10 text-white animate-bounce" />
            ) : (
              <Mic className="w-10 h-10 text-white" />
            )}
          </button>
        </div>

        {/* Live Audio Frequency Waveform Canvas */}
        <canvas
          ref={canvasRef}
          width={220}
          height={32}
          className="rounded-lg bg-slate-950/80 border border-slate-700/60"
        />
      </div>

      {/* Live Google Assistant Style Word-by-Word Transcription Display */}
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 border border-slate-800 text-left min-h-[90px] flex flex-col justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
          Live Assistant Transcription:
        </span>

        {liveTranscript ? (
          <div className="text-base font-bold text-white leading-relaxed my-1 flex flex-wrap gap-1.5">
            {spokenWords.map((word, i) => (
              <span
                key={i}
                className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded-md border border-emerald-500/30 animate-fade-in"
              >
                {word}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs italic text-slate-400 my-2">
            {micState === 'listening'
              ? 'Listening for child voice... Speak now!'
              : 'Tap microphone button above and pronounce answer clearly.'}
          </p>
        )}
      </div>

      {/* Strict Semantic Validation Result Feedback Box */}
      {matchResult && (
        <div className={`w-full p-4 rounded-2xl border text-sm font-extrabold shadow-lg transition ${
          matchResult.isMatch
            ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
            : 'bg-rose-950/90 border-rose-400 text-rose-200'
        }`}>
          <div className="flex items-start gap-3 text-left">
            {matchResult.isMatch ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-6 h-6 text-rose-400 flex-shrink-0 mt-0.5" />
            )}

            <div className="flex-1">
              <p className="text-base font-extrabold">
                {matchResult.isMatch ? '✅ Correct! Excellent Job!' : '❌ Incorrect'}
              </p>

              {!matchResult.isMatch && (
                <div className="mt-1 text-xs space-y-1">
                  <p className="text-amber-300 font-bold">
                    Expected Answer: <span className="underline">{primaryTarget}</span>
                  </p>
                  <p className="text-slate-300 font-medium">Please try again.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Microphone Error Handling Banner */}
      {errorMessage && (
        <div className="w-full p-3.5 bg-rose-900/80 border border-rose-500 rounded-2xl flex items-center justify-between text-left text-xs font-semibold text-rose-100">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-300 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>

          <button
            onClick={startListening}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition flex-shrink-0 ml-2"
          >
            Retry Mic
          </button>
        </div>
      )}

    </div>
  );
};
