import { SupportedLanguage } from '../types';
import { LANGUAGES } from './language';

export type SpeakCallback = (speaking: boolean) => void;

const ENCOURAGEMENTS = [
  "Amazing!",
  "Fantastic!",
  "Great effort!",
  "Let's practice once more!",
  "You are improving!",
  "Wonderful pronunciation!",
  "Super job!",
  "Keep going, superstar!",
  "I am so proud of you!",
  "Brilliant speech!"
];

const REWARD_PHRASES = [
  "Excellent!",
  "Wonderful!",
  "You did amazing!",
  "Let's learn again tomorrow!"
];

class SpeechHelper {
  private synth: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      this.initVoices();
    }
  }

  private initVoices() {
    if (!this.synth) return;
    const loadVoices = () => {
      this.voices = this.synth?.getVoices() || [];
    };

    loadVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = loadVoices;
    }
  }

  private getVoiceForLang(langCode: SupportedLanguage): SpeechSynthesisVoice | null {
    if (!this.voices || this.voices.length === 0) {
      if (this.synth) {
        this.voices = this.synth.getVoices();
      }
    }
    const targetLangTag = LANGUAGES.find(l => l.code === langCode)?.speechLang || 'en-US';
    const langPrefix = targetLangTag.split('-')[0];

    const langVoices = this.voices.filter(v => v.lang.startsWith(langPrefix) || v.lang === targetLangTag);
    const searchPool = langVoices.length > 0 ? langVoices : this.voices;

    // Prioritize high-quality female AI voices (Zira, Samantha, Victoria, Google US English Female, Natural, etc.)
    const femaleVoice = searchPool.find(v => 
      /female|zira|samantha|victoria|karen|moira|fiona|veena|google us english|natural/i.test(v.name)
    );

    return (
      femaleVoice ||
      searchPool.find(v => v.lang === targetLangTag) ||
      searchPool.find(v => v.lang.startsWith(langPrefix)) ||
      this.voices[0] ||
      null
    );
  }

  public getRandomEncouragement(): string {
    const idx = Math.floor(Math.random() * ENCOURAGEMENTS.length);
    return ENCOURAGEMENTS[idx];
  }

  public getRandomRewardPhrase(): string {
    const idx = Math.floor(Math.random() * REWARD_PHRASES.length);
    return REWARD_PHRASES[idx];
  }

  public speak(text: string, onStateChange?: SpeakCallback, langCode: SupportedLanguage = 'en'): Promise<void> {
    return new Promise((resolve) => {
      if (!this.synth) {
        if (onStateChange) onStateChange(false);
        resolve();
        return;
      }

      // Immediately stop any overlapping speech
      this.stop();

      // Cartoon voice formatting: slow down 40% and add natural sentence pauses
      const clearText = text.replace(/([.!?])/g, '$1 ... ');

      const utterance = new SpeechSynthesisUtterance(clearText);
      const voice = this.getVoiceForLang(langCode);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      }

      // Sweet female AI voice: friendly pitch, 40% slower speaking rate, warm & natural pauses
      utterance.pitch = 1.25; // Sweet, warm female tone
      utterance.rate = 0.60;  // Exactly 40% slower, gentle pace
      utterance.volume = 1;

      utterance.onstart = () => {
        if (onStateChange) onStateChange(true);
      };

      utterance.onend = () => {
        if (onStateChange) onStateChange(false);
        resolve();
      };

      utterance.onerror = () => {
        if (onStateChange) onStateChange(false);
        resolve();
      };

      this.synth.speak(utterance);
    });
  }

  public stop() {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  public listenSpeech(
    onResult: (transcript: string) => void,
    onError?: (err: string) => void,
    langCode: SupportedLanguage = 'en',
    onInterim?: (interimTranscript: string) => void
  ) {
    const SpeechRecognition = (window as unknown as { SpeechRecognition: any; webkitSpeechRecognition: any }).SpeechRecognition || (window as unknown as { SpeechRecognition: any; webkitSpeechRecognition: any }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      if (onError) onError("Speech recognition is not supported in this browser.");
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    
    const speechLangTag = LANGUAGES.find(l => l.code === langCode)?.speechLang || 'en-US';
    recognition.lang = speechLangTag;

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (interimTranscript && onInterim) {
        onInterim(interimTranscript);
      }

      if (finalTranscript) {
        onResult(finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      if (onError) onError(event.error);
    };

    // Wait 1.2 seconds after AI question before starting microphone listening
    setTimeout(() => {
      try {
        recognition.start();
      } catch (e) {
        // Handle if already listening
      }
    }, 1200);

    return recognition;
  }
}

export const speechHelper = new SpeechHelper();

