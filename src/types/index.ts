export type EmotionType = 
  | 'Happy' 
  | 'Excited' 
  | 'Confused' 
  | 'Sad' 
  | 'Tired' 
  | 'Neutral' 
  | 'Frustrated' 
  | 'Surprised' 
  | 'Angry' 
  | 'NotSure';

export type SupportedLanguage = 'en' | 'ta' | 'hi' | 'te' | 'ml' | 'kn' | 'mr' | 'bn';

export type SessionCategory = 
  | 'pronunciation'
  | 'alphabet'
  | 'listening'
  | 'bedtime-stories'
  | 'good-habits'
  | 'animal-recognition'
  | 'emotion-recognition'
  | 'object-recognition'
  | 'memory-games'
  | 'color-recognition'
  | 'shape-recognition'
  | 'counting'
  | 'relax';

export interface ChildProfile {
  name: string;
  gender: 'boy' | 'girl' | 'prefer-not-to-say';
  age: number;
  dateOfBirth: string;
  avatar: string;
  favoriteAnimal: string;
  favoriteColor: string;
}

export interface SessionHistoryItem {
  id: string;
  date: string; // YYYY-MM-DD
  time: string;
  moduleId: string;
  moduleTitle: string;
  starsEarned: number;
  completionPercent: number;
  durationSeconds: number;
  pronunciationScore: number;
  emotionDetected?: string;
  result: 'Completed' | 'Incomplete';
}

export interface ParentUser {
  parentName: string;
  email: string;
  child: ChildProfile;
  stars: number;
  streakCount: number;
  lastLoginDate: string; // YYYY-MM-DD
  completedSessionIds: string[];
  unlockedRewards: string[];
  sessionHistory?: SessionHistoryItem[];
  language: SupportedLanguage;
  parentPin?: string;
}

export interface SessionItem {
  id: string;
  titleKey: string;
  category: SessionCategory;
  descriptionKey: string;
  durationMinutes: number;
  icon: string;
  themeGradient: string;
  starsReward: number;
}

export interface SessionReport {
  sessionId: string;
  sessionTitle: string;
  date: string;
  starsEarned: number;
  wordsPracticed: string[];
  correctPronunciationCount: number;
  needsImprovementWords: string[];
  listeningScorePercent: number;
  attentionLevelPercent: number;
  detectedEmotions: Record<string, number>;
  primaryEmotion: EmotionType;
  aiSuggestions: string[];
}

export interface StoreReward {
  id: string;
  titleKey: string;
  costStars: number;
  icon: string;
  category: 'toys' | 'celebration' | 'indian-culture' | 'activities';
  descriptionKey: string;
  isUnlocked?: boolean;
  storyKey?: string;
  youtubeId?: string;
}

export interface StoryScene {
  id: number;
  text: string;
  characterAction: 'walk' | 'jump' | 'blink' | 'think' | 'talk';
  backgroundTheme: string;
  characterEmoji: string;
  soundCue?: string;
}

export interface StoryData {
  title: string;
  moral: string;
  scenes: StoryScene[];
}

export interface TimelineItem {
  id: string;
  date: string;
  title: string;
  detail: string;
  icon: string;
  type: 'session' | 'reward' | 'streak' | 'achievement';
}
