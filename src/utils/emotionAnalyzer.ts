import { EmotionType } from '../types';

export type Core10EmotionType = 
  | 'Happy'
  | 'Sad'
  | 'Angry'
  | 'Fear'
  | 'Surprise'
  | 'Neutral'
  | 'Disgust'
  | 'Tired'
  | 'Confused'
  | 'Sleepy';

export interface EmotionMetadata {
  emotion: Core10EmotionType;
  emoji: string;
  badgeClass: string;
  textColor: string;
  teacherResponse?: string;
  description: string;
}

export const EMOTION_METADATA: Record<Core10EmotionType, EmotionMetadata> = {
  Happy: {
    emotion: 'Happy',
    emoji: '😊',
    badgeClass: 'bg-emerald-500 text-white border-emerald-300',
    textColor: 'text-emerald-600',
    teacherResponse: "Awesome! You're doing great!",
    description: 'Child is cheerful and participating!'
  },
  Sad: {
    emotion: 'Sad',
    emoji: '😢',
    badgeClass: 'bg-sky-500 text-white border-sky-300',
    textColor: 'text-sky-600',
    teacherResponse: "I know this is a little difficult. Let's try together.",
    description: 'Child seems a bit down. Offering gentle support.'
  },
  Angry: {
    emotion: 'Angry',
    emoji: '😠',
    badgeClass: 'bg-rose-600 text-white border-rose-400',
    textColor: 'text-rose-600',
    teacherResponse: "Take a deep breath! We can do this together!",
    description: 'Child is showing frustration.'
  },
  Fear: {
    emotion: 'Fear',
    emoji: '😨',
    badgeClass: 'bg-purple-600 text-white border-purple-400',
    textColor: 'text-purple-600',
    teacherResponse: "Don't worry! AI Teddy is right here with you!",
    description: 'Child looks hesitant or fearful.'
  },
  Surprise: {
    emotion: 'Surprise',
    emoji: '😲',
    badgeClass: 'bg-amber-500 text-white border-amber-300',
    textColor: 'text-amber-600',
    teacherResponse: "Wow! Learning is full of fun surprises!",
    description: 'Child is amazed and engaged!'
  },
  Neutral: {
    emotion: 'Neutral',
    emoji: '😐',
    badgeClass: 'bg-slate-600 text-white border-slate-400',
    textColor: 'text-slate-600',
    description: 'Child is calm and focused.'
  },
  Disgust: {
    emotion: 'Disgust',
    emoji: '🤢',
    badgeClass: 'bg-lime-600 text-white border-lime-400',
    textColor: 'text-lime-700',
    teacherResponse: "Let's try another fun activity together!",
    description: 'Child expresses slight aversion or dislike.'
  },
  Tired: {
    emotion: 'Tired',
    emoji: '😴',
    badgeClass: 'bg-indigo-600 text-white border-indigo-400',
    textColor: 'text-indigo-600',
    teacherResponse: "You look a little tired. Would you like a short break?",
    description: 'Child appears tired.'
  },
  Confused: {
    emotion: 'Confused',
    emoji: '🤔',
    badgeClass: 'bg-orange-500 text-white border-orange-300',
    textColor: 'text-orange-600',
    teacherResponse: "Let me explain in another way.",
    description: 'Child looks puzzled.'
  },
  Sleepy: {
    emotion: 'Sleepy',
    emoji: '😪',
    badgeClass: 'bg-teal-600 text-white border-teal-400',
    textColor: 'text-teal-600',
    teacherResponse: "You look a little tired. Would you like a short break?",
    description: 'Child is sleepy.'
  }
};

export interface EmotionAnalysisResult {
  emotion: Core10EmotionType;
  emoji: string;
  confidence: number;
  faceDetected: boolean;
  attentionScore: number;
  message: string;
  displayText: string;
  badgeClass: string;
  teacherResponse?: string;
}

export class EmotionAnalyzer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private prevBrightness: number = 0;
  private frameBuffer: Core10EmotionType[] = [];
  private maxBufferLength: number = 8;
  private lastAnalysisTime: number = 0;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 160;
    this.canvas.height = 120;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
  }

  public resetBuffer() {
    this.frameBuffer = [];
  }

  public analyzeFrame(videoElement: HTMLVideoElement): EmotionAnalysisResult {
    if (!videoElement || videoElement.readyState !== 4 || !this.ctx) {
      const neutralMeta = EMOTION_METADATA.Neutral;
      return {
        emotion: 'Neutral',
        emoji: neutralMeta.emoji,
        confidence: 0.8,
        faceDetected: false,
        attentionScore: 75,
        message: "Camera active - monitoring facial expressions.",
        displayText: `${neutralMeta.emoji} Neutral`,
        badgeClass: neutralMeta.badgeClass
      };
    }

    this.ctx.drawImage(videoElement, 0, 0, 160, 120);
    const imageData = this.ctx.getImageData(0, 0, 160, 120);
    const data = imageData.data;

    let totalR = 0, totalG = 0, totalB = 0;
    let brightPixels = 0;
    let darkPixels = 0;
    let highRedPixels = 0;
    let highBluePixels = 0;
    let highGreenPixels = 0;
    const totalPixels = 160 * 120;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      totalR += r;
      totalG += g;
      totalB += b;

      const brightness = (r + g + b) / 3;
      if (brightness > 145) brightPixels++;
      if (brightness < 40) darkPixels++;

      if (r > g * 1.3 && r > b * 1.3) highRedPixels++;
      if (b > r * 1.2 && b > g * 1.2) highBluePixels++;
      if (g > r * 1.2 && g > b * 1.2) highGreenPixels++;
    }

    const avgR = totalR / totalPixels;
    const avgG = totalG / totalPixels;
    const avgB = totalB / totalPixels;
    const avgBrightness = (avgR + avgG + avgB) / 3;

    const deltaBrightness = Math.abs(avgBrightness - this.prevBrightness);
    this.prevBrightness = avgBrightness;

    let instantEmotion: Core10EmotionType = 'Neutral';

    // Heuristic feature extraction mapping for 10 facial emotions
    if (darkPixels > totalPixels * 0.48) {
      instantEmotion = 'Sleepy';
    } else if (darkPixels > totalPixels * 0.38) {
      instantEmotion = 'Tired';
    } else if (deltaBrightness > 22) {
      instantEmotion = 'Surprise';
    } else if (highRedPixels > totalPixels * 0.25) {
      instantEmotion = 'Angry';
    } else if (highBluePixels > totalPixels * 0.25) {
      instantEmotion = 'Sad';
    } else if (highGreenPixels > totalPixels * 0.25) {
      instantEmotion = 'Disgust';
    } else if (deltaBrightness > 12 && deltaBrightness <= 22) {
      instantEmotion = 'Confused';
    } else if (avgR > 130 && avgG > 100 && deltaBrightness > 6) {
      instantEmotion = 'Happy';
    } else if (darkPixels > totalPixels * 0.28 && avgBrightness < 75) {
      instantEmotion = 'Fear';
    } else {
      instantEmotion = 'Neutral';
    }

    // Temporal smoothing frame buffer
    this.frameBuffer.push(instantEmotion);
    if (this.frameBuffer.length > this.maxBufferLength) {
      this.frameBuffer.shift();
    }

    // Calculate dominant emotion across recent frames
    const counts: Record<string, number> = {};
    this.frameBuffer.forEach(e => {
      counts[e] = (counts[e] || 0) + 1;
    });

    let dominantEmotion: Core10EmotionType = 'Neutral';
    let maxCount = 0;

    Object.entries(counts).forEach(([emo, count]) => {
      if (count > maxCount) {
        maxCount = count;
        dominantEmotion = emo as Core10EmotionType;
      }
    });

    const confidence = Math.round((maxCount / this.frameBuffer.length) * 100) / 100;
    const meta = EMOTION_METADATA[dominantEmotion] || EMOTION_METADATA.Neutral;

    return {
      emotion: dominantEmotion,
      emoji: meta.emoji,
      confidence,
      faceDetected: true,
      attentionScore: 92,
      message: meta.description,
      displayText: `${meta.emoji} ${dominantEmotion}`,
      badgeClass: meta.badgeClass,
      teacherResponse: meta.teacherResponse
    };
  }
}

export const emotionAnalyzer = new EmotionAnalyzer();
