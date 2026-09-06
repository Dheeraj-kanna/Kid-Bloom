import React, { useState, useEffect } from 'react';
import { StoryData } from '../../types';
import { soundFX } from '../../utils/soundEffects';
import { Play, Pause, RotateCcw, Volume2, Sparkles, CheckCircle2, Maximize2 } from 'lucide-react';

interface StoriesSessionProps {
  onSessionComplete: (score: number, wordsPracticed: string[]) => void;
  onTeddySpeak: (text: string) => void;
}

const CINEMATIC_STORY: StoryData = {
  title: 'The Wolf & The Sour Grapes (Panchatantra / Aesop)',
  moral: 'It is easy to dislike what you cannot get. Always stay patient and humble!',
  scenes: [
    {
      id: 1,
      text: 'Scene 1: On a warm sunny day, a hungry wolf was walking gently through a beautiful enchanted forest...',
      characterAction: 'walk',
      backgroundTheme: 'from-emerald-300 via-green-200 to-teal-300',
      characterEmoji: '🐺 🌳 🍃'
    },
    {
      id: 2,
      text: 'Scene 2: Suddenly, the wolf noticed juicy purple grapes hanging high up on a tall vineyard grapevine!',
      characterAction: 'think',
      backgroundTheme: 'from-purple-200 via-pink-200 to-amber-100',
      characterEmoji: '🍇 ✨ 🐺'
    },
    {
      id: 3,
      text: 'Scene 3: The wolf took a big run and jumped up with all his strength to grab the sweet grapes!',
      characterAction: 'jump',
      backgroundTheme: 'from-amber-200 via-orange-200 to-pink-200',
      characterEmoji: '🚀 🐺 🍇'
    },
    {
      id: 4,
      text: 'Scene 4: He tried jumping again and again! Jump! Jump! But the grapes were too high up in the sky!',
      characterAction: 'jump',
      backgroundTheme: 'from-sky-200 via-indigo-200 to-purple-200',
      characterEmoji: '💨 🐺 🍇'
    },
    {
      id: 5,
      text: 'Scene 5: Exhausted, the wolf walked away turning his nose up and saying: "Bah! The grapes are sour anyway!"',
      characterAction: 'walk',
      backgroundTheme: 'from-slate-300 via-purple-200 to-pink-200',
      characterEmoji: '😤 🐺 🍇'
    },
    {
      id: 6,
      text: 'Scene 6: Moral Lesson: Be honest with yourself! Always keep trying with patience and gratitude.',
      characterAction: 'talk',
      backgroundTheme: 'from-yellow-200 via-amber-200 to-pink-200',
      characterEmoji: '🌟 📖 💖'
    }
  ]
};

export const StoriesSession: React.FC<StoriesSessionProps> = ({ onSessionComplete, onTeddySpeak }) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const currentScene = CINEMATIC_STORY.scenes[sceneIdx];

  // Auto scene narration & camera progression
  useEffect(() => {
    onTeddySpeak(currentScene.text);

    if (!isPlaying) return;

    const timer = setTimeout(() => {
      if (sceneIdx + 1 < CINEMATIC_STORY.scenes.length) {
        setSceneIdx(prev => prev + 1);
      } else {
        setIsPlaying(false);
      }
    }, 6000);

    return () => clearTimeout(timer);
  }, [sceneIdx, isPlaying]);

  const handlePlayPause = () => {
    soundFX.playPop();
    setIsPlaying(!isPlaying);
  };

  const handleReplay = () => {
    soundFX.playPop();
    setSceneIdx(0);
    setIsPlaying(true);
  };

  const handleFinish = () => {
    soundFX.playSuccessFanfare();
    onSessionComplete(98, ['Wolf & Sour Grapes', 'Panchatantra Moral']);
  };

  return (
    <div className="bg-white/90 rounded-3xl p-6 shadow-xl border-4 border-purple-200 flex flex-col items-center text-center select-none relative overflow-hidden">
      
      {/* Top Banner */}
      <div className="inline-block px-3.5 py-1 bg-purple-100 text-purple-900 font-extrabold text-xs rounded-full mb-3">
        🎬 Animated Cinematic Story • Scene {sceneIdx + 1} of {CINEMATIC_STORY.scenes.length}
      </div>

      <h3 className="text-xl font-extrabold text-slate-800 mb-2">{CINEMATIC_STORY.title}</h3>

      {/* Disney-style Animated Cinematic Viewport */}
      <div className={`w-full max-w-xl h-64 rounded-3xl bg-gradient-to-r ${currentScene.backgroundTheme} border-4 border-white shadow-2xl flex flex-col items-center justify-center p-6 my-2 relative overflow-hidden transition-all duration-700`}>
        
        {/* Animated Character & Motion */}
        <div className={`text-7xl my-3 transition-transform duration-700 ${
          currentScene.characterAction === 'jump' ? 'animate-bounce text-8xl scale-125' :
          currentScene.characterAction === 'walk' ? 'animate-pulse translate-x-4' : 'animate-float-item'
        }`}>
          {currentScene.characterEmoji}
        </div>

        {/* Subtitle Box */}
        <div className="absolute bottom-3 inset-x-4 p-3 bg-slate-900/80 backdrop-blur-md rounded-2xl border border-white/20 text-white text-xs sm:text-sm font-bold shadow-md">
          {currentScene.text}
        </div>
      </div>

      {/* Cinematic Playback Controls */}
      <div className="flex items-center justify-center gap-3 my-4">
        <button
          onClick={handlePlayPause}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-purple-600 text-white font-bold text-xs shadow-md hover:bg-purple-700 transition"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
          <span>{isPlaying ? 'Pause' : 'Play Cinematic'}</span>
        </button>

        <button
          onClick={handleReplay}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 transition"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Replay Story</span>
        </button>
      </div>

      {/* Moral Lesson Banner */}
      {sceneIdx + 1 === CINEMATIC_STORY.scenes.length && (
        <div className="w-full max-w-md p-4 bg-gradient-to-r from-amber-100 to-yellow-100 rounded-2xl border border-amber-300 my-2 animate-bounce-slow">
          <h4 className="text-xs font-extrabold text-amber-900 uppercase">🌟 Moral Lesson</h4>
          <p className="text-sm font-bold text-amber-950 mt-1">{CINEMATIC_STORY.moral}</p>
        </div>
      )}

      {/* Finish Session */}
      <button
        onClick={handleFinish}
        className="mt-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-base shadow-md hover:scale-105 transition btn-bubble"
      >
        Complete Cinematic Story & Earn +6 Stars ⭐
      </button>
    </div>
  );
};
