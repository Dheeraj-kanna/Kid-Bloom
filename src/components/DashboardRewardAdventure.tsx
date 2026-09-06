import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ParentUser } from '../types';
import { soundFX } from '../utils/soundEffects';
import { speechHelper } from '../utils/speechSynth';
import { 
  Gift, Star, Lock, CheckCircle2, Sparkles, Volume2, 
  RotateCcw, Play, Award, X, HelpCircle, Trophy, ArrowRight
} from 'lucide-react';

interface DashboardRewardAdventureProps {
  user: ParentUser;
  onSpendStars: (cost: number) => void;
  onTeddySpeak: (text: string) => void;
}

interface MysteryBoxItem {
  id: string;
  boxNumber: number;
  starCost: number;
  rewardTitle: string;
  rewardDescription: string;
  type: 'game' | 'story';
  youtubeId?: string;
}

const MYSTERY_REWARDS: MysteryBoxItem[] = [
  {
    id: 'reward-1',
    boxNumber: 1,
    starCost: 5,
    rewardTitle: 'Panchatantra Tales 📚',
    rewardDescription: 'Panchatantra moral stories for kids.',
    type: 'story',
    youtubeId: '5Fm_ZC_AjdQ'
  },
  {
    id: 'reward-2',
    boxNumber: 2,
    starCost: 6,
    rewardTitle: 'Candy Pack 🍬',
    rewardDescription: 'Fun Candy Pack short video.',
    type: 'story',
    youtubeId: 'gzN3wTYVeoE'
  },
  {
    id: 'reward-3',
    boxNumber: 3,
    starCost: 7,
    rewardTitle: 'Coloring Palette 🎨',
    rewardDescription: 'Interactive Balloon Burst & Coloring Palette Game! Reach 50 Points to win!',
    type: 'game'
  },
  {
    id: 'reward-4',
    boxNumber: 4,
    starCost: 8,
    rewardTitle: 'ISRO Chandrayaan 🚀',
    rewardDescription: 'ISRO Chandrayaan Moon Mission story video for kids.',
    type: 'story',
    youtubeId: 'rX1JIlHARa0'
  },
  {
    id: 'reward-5',
    boxNumber: 5,
    starCost: 10,
    rewardTitle: 'Festival Diwali 🪔',
    rewardDescription: 'Diwali celebration & festival story video for kids.',
    type: 'story',
    youtubeId: 'rH8xIXh6wHM'
  },
  {
    id: 'reward-6',
    boxNumber: 6,
    starCost: 12,
    rewardTitle: 'Yoga For Kids 🧘',
    rewardDescription: 'Fun and healthy Yoga exercises for kids.',
    type: 'story',
    youtubeId: 'ErmHGFMRtm0'
  },
  {
    id: 'reward-7',
    boxNumber: 7,
    starCost: 14,
    rewardTitle: 'The Boy Who Cried Wolf 🐺',
    rewardDescription: 'Moral story video with interactive questions.',
    type: 'story',
    youtubeId: 'pQ33S_t1N38'
  },
  {
    id: 'reward-8',
    boxNumber: 8,
    starCost: 15,
    rewardTitle: 'The Ant and the Grasshopper 🐜',
    rewardDescription: 'Story video with AI narration & star quiz.',
    type: 'story',
    youtubeId: 'TOTd78ZTDGE'
  }
];

export const DashboardRewardAdventure: React.FC<DashboardRewardAdventureProps> = ({
  user,
  onSpendStars,
  onTeddySpeak
}) => {
  const [openedBoxes, setOpenedBoxes] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    user.unlockedRewards.forEach(id => { init[id] = true; });
    return init;
  });

  const [openingBoxId, setOpeningBoxId] = useState<string | null>(null);
  const [activePlayableGame, setActivePlayableGame] = useState<MysteryBoxItem | null>(null);
  
  // Story Video Controls State (Requirement 2)
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(true);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);

  // GAME 1: Balloon Burst State
  const [balloonScore, setBalloonScore] = useState(0);
  const [balloons, setBalloons] = useState([
    { id: 1, color: 'bg-rose-500', isBlack: false, popped: false },
    { id: 2, color: 'bg-yellow-400', isBlack: false, popped: false },
    { id: 3, color: 'bg-slate-900', isBlack: true, popped: false },
    { id: 4, color: 'bg-sky-500', isBlack: false, popped: false },
    { id: 5, color: 'bg-emerald-500', isBlack: false, popped: false },
    { id: 6, color: 'bg-purple-500', isBlack: false, popped: false },
    { id: 7, color: 'bg-slate-900', isBlack: true, popped: false },
    { id: 8, color: 'bg-amber-400', isBlack: false, popped: false }
  ]);

  // GAME 2: Dino Egg Rescue State
  const [hatchedDinos, setHatchedDinos] = useState<number>(0);
  const [bushes, setBushes] = useState([
    { id: 1, hasEgg: true, searched: false },
    { id: 2, hasEgg: true, searched: false },
    { id: 3, hasEgg: false, searched: false },
    { id: 4, hasEgg: true, searched: false },
    { id: 5, hasEgg: true, searched: false },
    { id: 6, hasEgg: true, searched: false }
  ]);

  // GAME 3: Pirate Treasure Map State
  const [pirateCoins, setPirateCoins] = useState(0);
  const [chests, setChests] = useState([
    { id: 1, opened: false },
    { id: 2, opened: false },
    { id: 3, opened: false },
    { id: 4, opened: false },
    { id: 5, opened: false }
  ]);

  // GAME 4: Space Star Explorer State
  const [spaceStars, setSpaceStars] = useState(0);
  const [spaceObjects, setSpaceObjects] = useState([
    { id: 1, isMeteor: false, collected: false },
    { id: 2, isMeteor: false, collected: false },
    { id: 3, isMeteor: true, collected: false },
    { id: 4, isMeteor: false, collected: false },
    { id: 5, isMeteor: false, collected: false },
    { id: 6, isMeteor: false, collected: false }
  ]);

  // GAME 5: Memory Match State
  const memoryIcons = ['🦁', '🐼', '🦄', '🐯', '🐰', '🐬'];
  const [memoryCards, setMemoryCards] = useState<Array<{ id: number; icon: string; flipped: boolean; matched: boolean }>>([]);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);

  // STORY QUIZ State (Games 6, 7, 8)
  const [quizScore, setQuizScore] = useState(0);

  // Subway Surfers Style Mystery Box Opening Modal State
  const [selectedBoxToOpen, setSelectedBoxToOpen] = useState<MysteryBoxItem | null>(null);
  const [boxOpenStage, setBoxOpenStage] = useState<'closed' | 'opening' | 'revealed'>('closed');

  const initMemoryGame = () => {
    const paired = [...memoryIcons, ...memoryIcons]
      .sort(() => Math.random() - 0.5)
      .map((icon, idx) => ({ id: idx, icon, flipped: false, matched: false }));
    setMemoryCards(paired);
    setSelectedCards([]);
  };

  const handleOpenBox = (item: MysteryBoxItem) => {
    const isOpened = openedBoxes[item.id];

    if (isOpened) {
      soundFX.playPop();
      launchGame(item);
      return;
    }

    if (user.stars < item.starCost) {
      soundFX.playPop();
      onTeddySpeak(`You need ${item.starCost} stars to claim Mystery Box ${item.boxNumber}! Complete more sessions to earn stars! ⭐`);
      return;
    }

    // Open Subway Surfers Style Mystery Box Modal Popup
    soundFX.playPop();
    setSelectedBoxToOpen(item);
    setBoxOpenStage('closed');
    onTeddySpeak(`Tap the Mystery Box to open your reward!`);
  };

  const triggerMysteryBoxOpen = () => {
    if (!selectedBoxToOpen || boxOpenStage === 'opening') return;

    setBoxOpenStage('opening');
    soundFX.playSuccessFanfare();

    confetti({
      particleCount: 220,
      spread: 110,
      origin: { y: 0.5 }
    });

    onSpendStars(selectedBoxToOpen.starCost);
    setOpenedBoxes(prev => ({ ...prev, [selectedBoxToOpen.id]: true }));

    setTimeout(() => {
      setBoxOpenStage('revealed');
      onTeddySpeak(`Hooray! You unlocked ${selectedBoxToOpen.rewardTitle}! Tap to play your reward adventure!`);
    }, 1200);
  };

  const launchGame = (item: MysteryBoxItem) => {
    setActivePlayableGame(item);
    setIsVideoPlaying(true);
    setShowSubtitles(true);
    setBalloonScore(0);
    setHatchedDinos(0);
    setPirateCoins(0);
    setSpaceStars(0);
    setQuizScore(0);
    setBalloons(balloons.map(b => ({ ...b, popped: false })));
    setBushes(bushes.map(b => ({ ...b, searched: false })));
    setChests(chests.map(c => ({ ...c, opened: false })));
    setSpaceObjects(spaceObjects.map(s => ({ ...s, collected: false })));
    if (item.id === 'reward-5') {
      initMemoryGame();
    }
  };

  const handleFinishGameVictory = () => {
    soundFX.playSuccessFanfare();
    confetti({ particleCount: 140, spread: 80, origin: { y: 0.5 } });
    onTeddySpeak(`Fantastic job completing ${activePlayableGame?.rewardTitle}! Reward saved to your profile!`);
    setTimeout(() => {
      speechHelper.stop();
      setActivePlayableGame(null);
    }, 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 select-none relative z-10 pb-24">
      
      {/* Header */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-white/90 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>Dashboard 3</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight mt-2">
            Reward Adventure 🎁
          </h1>
          <p className="text-sm font-semibold text-slate-600 max-w-2xl mt-1">
            Claim earned Mystery Boxes to watch interactive animated moral stories and play reward games!
          </p>
        </div>

        <div className="flex items-center gap-3 bg-yellow-100/90 p-4 rounded-3xl border-2 border-yellow-300 shadow-md">
          <Star className="w-10 h-10 text-yellow-500 fill-yellow-400 star-shine" />
          <div>
            <span className="text-xs font-bold text-amber-800 uppercase block">Available Stars</span>
            <span className="text-2xl font-extrabold text-amber-900">{user.stars} Stars</span>
          </div>
        </div>
      </div>

      {/* Grid of 8 Mystery Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
        {MYSTERY_REWARDS.map((item) => {
          const isOpened = openedBoxes[item.id];
          const isOpening = openingBoxId === item.id;
          const canAfford = user.stars >= item.starCost;

          return (
            <div
              key={item.id}
              onClick={() => handleOpenBox(item)}
              className={`relative p-6 rounded-3xl text-center shadow-xl transition-all duration-300 border-4 flex flex-col items-center justify-between h-64 cursor-pointer ${
                isOpened
                  ? 'bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500 text-white border-white hover:scale-105'
                  : isOpening
                  ? 'bg-amber-100 border-amber-400 scale-105 animate-bounce'
                  : canAfford
                  ? 'bg-gradient-to-br from-amber-400 via-pink-400 to-purple-500 border-white hover:scale-105 shadow-2xl'
                  : 'bg-slate-200 border-slate-300 opacity-70'
              }`}
            >
              {/* Box Number Header */}
              <div className="w-full flex items-center justify-between">
                <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-white/30 text-white">
                  Box #{item.boxNumber}
                </span>

                {isOpened ? (
                  <span className="text-xs font-bold text-emerald-900 bg-white px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Claimed ✅
                  </span>
                ) : (
                  <span className="text-xs font-extrabold text-amber-900 bg-yellow-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-yellow-500" /> {item.starCost} Stars
                  </span>
                )}
              </div>

              {/* Box Animation / Icon */}
              <div className="my-2">
                {isOpened ? (
                  <div className="space-y-1">
                    <span className="text-5xl block">{item.type === 'story' ? '🎬' : '🎮'}</span>
                    <span className="text-sm font-extrabold text-white block drop-shadow-xs">{item.rewardTitle}</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Gift className={`w-16 h-16 mx-auto ${canAfford ? 'text-white animate-bounce' : 'text-slate-400'}`} />
                    <span className="text-sm font-bold text-white block">Mystery Box #{item.boxNumber}</span>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="w-full pt-2 border-t border-white/20">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenBox(item);
                  }}
                  className={`w-full py-2 rounded-xl font-extrabold text-xs shadow-md transition ${
                    isOpened
                      ? 'bg-white text-slate-900 hover:bg-emerald-100 btn-bubble'
                      : canAfford
                      ? 'bg-white text-slate-900 hover:bg-amber-300 btn-bubble'
                      : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {isOpened ? (item.type === 'story' ? 'Watch Story Video 🎬' : 'Play Mini-Game 🕹️') : canAfford ? 'Claim Reward 🎁' : `Need ${item.starCost} Stars`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* SUBWAY SURFERS STYLE MYSTERY BOX OPENING POPUP MODAL */}
      {selectedBoxToOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none overflow-y-auto">
          <div className="w-full max-w-lg bg-gradient-to-b from-slate-900 via-purple-950 to-indigo-950 rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-amber-400 relative text-center overflow-hidden my-auto space-y-6">
            
            {/* Background Glow */}
            <div className="absolute -top-24 -left-24 w-72 h-72 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

            {/* Close Button */}
            <button
              onClick={() => {
                setSelectedBoxToOpen(null);
                setBoxOpenStage('closed');
              }}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition z-20"
            >
              <X className="w-5 h-5" />
            </button>

            {/* STAGE 1 & 2: CLOSED OR OPENING */}
            {boxOpenStage !== 'revealed' ? (
              <div className="space-y-6 py-4 relative z-10">
                <div className="space-y-1">
                  <span className="px-4 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider shadow-md">
                    Mystery Box #{selectedBoxToOpen.boxNumber}
                  </span>
                  <h2 className="text-3xl font-extrabold text-white tracking-tight mt-3">
                    {boxOpenStage === 'opening' ? 'BURSTING OPEN! 💥' : 'TAP TO OPEN MYSTERY BOX!'}
                  </h2>
                  <p className="text-xs font-bold text-amber-200/90">
                    {boxOpenStage === 'opening' ? 'Unlocking your super fun secret reward...' : `Cost: ${selectedBoxToOpen.starCost} Stars ⭐`}
                  </p>
                </div>

                {/* Subway Surfers Animated Mystery Box */}
                <div className="relative py-6 flex items-center justify-center">
                  <div
                    onClick={triggerMysteryBoxOpen}
                    className={`relative transition-all duration-300 ${
                      boxOpenStage === 'opening'
                        ? 'scale-125 animate-bounce text-8xl drop-shadow-[0_0_35px_rgba(251,191,36,0.9)]'
                        : 'scale-110 hover:scale-125 text-7xl animate-pulse cursor-pointer drop-shadow-[0_0_20px_rgba(251,191,36,0.6)]'
                    }`}
                  >
                    🎁
                    
                    <div className="absolute inset-0 flex items-center justify-center animate-spin pointer-events-none">
                      <Sparkles className="w-24 h-24 text-amber-300 opacity-60" />
                    </div>
                  </div>
                </div>

                {/* Big Action Button */}
                <button
                  disabled={boxOpenStage === 'opening'}
                  onClick={triggerMysteryBoxOpen}
                  className={`w-full py-4 rounded-2xl font-black text-lg shadow-2xl transition transform btn-bubble ${
                    boxOpenStage === 'opening'
                      ? 'bg-amber-500 text-slate-950 animate-pulse'
                      : 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 hover:scale-105 shadow-amber-500/50'
                  }`}
                >
                  {boxOpenStage === 'opening' ? 'OPENING MYSTERY BOX... ✨' : 'OPEN MYSTERY BOX 🎁'}
                </button>
              </div>
            ) : (
              /* STAGE 3: REWARD REVEALED (SUBWAY SURFERS WIN POPUP) */
              <div className="space-y-6 py-2 relative z-10">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-black uppercase tracking-wider shadow-lg">
                    <Sparkles className="w-4 h-4 fill-slate-950" /> REWARD UNLOCKED! 🎉
                  </div>
                  <h2 className="text-3xl font-extrabold text-amber-300 drop-shadow-md">
                    CONGRATULATIONS!
                  </h2>
                </div>

                {/* Revealed Reward Card */}
                <div className="p-6 rounded-3xl bg-gradient-to-b from-white/10 to-white/5 border-2 border-amber-300/60 backdrop-blur-md space-y-3 shadow-2xl">
                  <span className="text-6xl block transform hover:scale-110 transition duration-300 drop-shadow-[0_0_20px_rgba(251,191,36,0.8)]">
                    {selectedBoxToOpen.type === 'story' ? '🎬' : '🎮'}
                  </span>
                  <h3 className="text-2xl font-extrabold text-white">
                    {selectedBoxToOpen.rewardTitle}
                  </h3>
                  <p className="text-xs font-semibold text-slate-300 leading-relaxed max-w-xs mx-auto">
                    {selectedBoxToOpen.rewardDescription}
                  </p>
                </div>

                {/* Launch / Play Buttons */}
                <div className="space-y-3 pt-2">
                  <button
                    onClick={() => {
                      const item = selectedBoxToOpen;
                      setSelectedBoxToOpen(null);
                      setBoxOpenStage('closed');
                      launchGame(item);
                    }}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 text-slate-950 font-black text-base shadow-2xl hover:scale-105 transition btn-bubble flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5 fill-slate-950" />
                    {selectedBoxToOpen.type === 'story' ? 'WATCH STORY VIDEO NOW 🎬' : 'PLAY REWARD GAME NOW 🚀'}
                  </button>

                  <button
                    onClick={() => {
                      setSelectedBoxToOpen(null);
                      setBoxOpenStage('closed');
                    }}
                    className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold transition"
                  >
                    Close & Back to Rewards
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* FULLY PLAYABLE MINI-GAME / STORY THEATER MODAL WINDOW */}
      {activePlayableGame && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/85 backdrop-blur-lg select-none overflow-y-auto">
          <div className="w-full max-w-3xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-amber-300 relative overflow-hidden my-auto max-h-[92vh] flex flex-col space-y-4">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b pb-4 border-slate-100">
              <div className="flex items-center gap-3">
                <Trophy className="w-8 h-8 text-amber-500 animate-bounce" />
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-800">{activePlayableGame.rewardTitle}</h2>
                  <p className="text-xs font-semibold text-slate-500">{activePlayableGame.rewardDescription}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  speechHelper.stop();
                  setActivePlayableGame(null);
                }}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* GAME 1: Balloon Burst Bonanza */}
            {activePlayableGame.id === 'reward-1' && (
              <div className="py-6 text-center space-y-4 flex-1">
                <div className="flex items-center justify-between max-w-md mx-auto p-3 bg-amber-50 rounded-2xl border border-amber-200 font-extrabold text-amber-900">
                  <span>Target Goal: 50 Points</span>
                  <span className="text-lg">Score: {balloonScore} / 50</span>
                </div>

                <div className="grid grid-cols-4 gap-4 max-w-md mx-auto py-4">
                  {balloons.map((b) => (
                    <button
                      key={b.id}
                      disabled={b.popped}
                      onClick={() => {
                        if (b.isBlack) {
                          soundFX.playPop();
                          setBalloonScore(Math.max(0, balloonScore - 10));
                        } else {
                          soundFX.playStarReward();
                          const newScore = balloonScore + 10;
                          setBalloonScore(newScore);
                          if (newScore >= 50) handleFinishGameVictory();
                        }
                        setBalloons(balloons.map(x => x.id === b.id ? { ...x, popped: true } : x));
                      }}
                      className={`h-24 rounded-full shadow-lg flex items-center justify-center text-white text-3xl font-extrabold transition transform hover:scale-110 btn-bubble ${
                        b.popped ? 'opacity-20 scale-75' : b.color
                      }`}
                    >
                      {b.popped ? '💥' : b.isBlack ? '💣' : '🎈'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* GAME 2: Dinosaur Egg Rescue */}
            {activePlayableGame.id === 'reward-2' && (
              <div className="py-6 text-center space-y-4 flex-1">
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 font-extrabold text-emerald-900 max-w-md mx-auto">
                  Rescued Baby Dinos: {hatchedDinos} / 5 🦖
                </div>

                <div className="grid grid-cols-3 gap-4 max-w-md mx-auto py-4">
                  {bushes.map((bush) => (
                    <button
                      key={bush.id}
                      disabled={bush.searched}
                      onClick={() => {
                        soundFX.playStarReward();
                        setBushes(bushes.map(b => b.id === bush.id ? { ...b, searched: true } : b));
                        if (bush.hasEgg) {
                          const newCount = hatchedDinos + 1;
                          setHatchedDinos(newCount);
                          if (newCount >= 5) handleFinishGameVictory();
                        }
                      }}
                      className={`h-28 rounded-3xl text-4xl flex items-center justify-center border-4 transition ${
                        bush.searched
                          ? bush.hasEgg ? 'bg-emerald-100 border-emerald-400' : 'bg-slate-100 border-slate-300'
                          : 'bg-emerald-600 border-emerald-700 text-white hover:scale-105'
                      }`}
                    >
                      {bush.searched ? (bush.hasEgg ? '🦖' : '🍂') : '🌿'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* GAME 3: Pirate Treasure Hunt */}
            {activePlayableGame.id === 'reward-3' && (
              <div className="py-6 text-center space-y-4 flex-1">
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 font-extrabold text-amber-900 max-w-md mx-auto">
                  Gold Coins Collected: {pirateCoins} / 50 🪙
                </div>

                <div className="grid grid-cols-3 gap-4 max-w-md mx-auto py-4">
                  {chests.map((chest) => (
                    <button
                      key={chest.id}
                      disabled={chest.opened}
                      onClick={() => {
                        soundFX.playStarReward();
                        setChests(chests.map(c => c.id === chest.id ? { ...c, opened: true } : c));
                        const newCoins = pirateCoins + 10;
                        setPirateCoins(newCoins);
                        if (newCoins >= 50) handleFinishGameVictory();
                      }}
                      className={`h-24 rounded-2xl text-4xl flex items-center justify-center border-4 transition ${
                        chest.opened ? 'bg-yellow-100 border-yellow-400' : 'bg-amber-800 border-amber-900 text-white hover:scale-105'
                      }`}
                    >
                      {chest.opened ? '🪙' : '📦'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* GAME 4: Space Star Explorer */}
            {activePlayableGame.id === 'reward-4' && (
              <div className="py-6 text-center space-y-4 flex-1">
                <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-200 font-extrabold text-indigo-900 max-w-md mx-auto">
                  Space Stars Gathered: {spaceStars} / 50 ⭐
                </div>

                <div className="grid grid-cols-3 gap-4 max-w-md mx-auto py-4">
                  {spaceObjects.map((obj) => (
                    <button
                      key={obj.id}
                      disabled={obj.collected}
                      onClick={() => {
                        if (obj.isMeteor) {
                          soundFX.playPop();
                          setSpaceStars(Math.max(0, spaceStars - 10));
                        } else {
                          soundFX.playStarReward();
                          const newScore = spaceStars + 10;
                          setSpaceStars(newScore);
                          if (newScore >= 50) handleFinishGameVictory();
                        }
                        setSpaceObjects(spaceObjects.map(s => s.id === obj.id ? { ...s, collected: true } : s));
                      }}
                      className={`h-24 rounded-2xl text-4xl flex items-center justify-center border-4 transition ${
                        obj.collected ? 'bg-slate-100 border-slate-300' : 'bg-slate-900 border-indigo-500 hover:scale-105'
                      }`}
                    >
                      {obj.collected ? '💥' : obj.isMeteor ? '☄️' : '⭐'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* GAME 5: Memory Card Match (12 cards) */}
            {activePlayableGame.id === 'reward-5' && (
              <div className="py-6 text-center space-y-4 flex-1">
                <div className="text-sm font-bold text-slate-600">Match 6 pairs to win!</div>
                <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
                  {memoryCards.map((card) => (
                    <button
                      key={card.id}
                      onClick={() => {
                        if (card.flipped || card.matched || selectedCards.length === 2) return;
                        soundFX.playPop();
                        const updated = memoryCards.map(c => c.id === card.id ? { ...c, flipped: true } : c);
                        setMemoryCards(updated);

                        const newSelected = [...selectedCards, card.id];
                        setSelectedCards(newSelected);

                        if (newSelected.length === 2) {
                          const first = memoryCards.find(c => c.id === newSelected[0]);
                          if (first && first.icon === card.icon) {
                            soundFX.playStarReward();
                            setTimeout(() => {
                              const matchUpdated = memoryCards.map(c => (c.id === first.id || c.id === card.id) ? { ...c, matched: true } : c);
                              setMemoryCards(matchUpdated);
                              setSelectedCards([]);
                              if (matchUpdated.every(c => c.matched || c.id === first.id || c.id === card.id)) {
                                handleFinishGameVictory();
                              }
                            }, 400);
                          } else {
                            setTimeout(() => {
                              setMemoryCards(prev => prev.map(c => (c.id === first?.id || c.id === card.id) ? { ...c, flipped: false } : c));
                              setSelectedCards([]);
                            }, 800);
                          }
                        }
                      }}
                      className={`h-20 rounded-2xl text-3xl flex items-center justify-center border-2 transition ${
                        card.flipped || card.matched ? 'bg-amber-100 border-amber-400' : 'bg-slate-800 border-slate-700 text-white'
                      }`}
                    >
                      {card.flipped || card.matched ? card.icon : '❓'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STORIES & REWARD VIDEOS: Interactive Video Theater + Full YouTube Controls */}
            {activePlayableGame.youtubeId && (
              <div className="py-2 space-y-4 flex-1 overflow-y-auto">
                
                {/* YouTube Video Player Container */}
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-800 bg-black">
                  {isVideoPlaying ? (
                    <iframe
                      id="story-youtube-iframe"
                      className="w-full h-full border-0"
                      src={`https://www.youtube.com/embed/${activePlayableGame.youtubeId}?autoplay=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
                      title={activePlayableGame.rewardTitle}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : (
                    /* Thumbnail preview when paused or replay */
                    <div className="relative w-full h-full">
                      <img
                        src={`https://img.youtube.com/vi/${activePlayableGame.youtubeId}/hqdefault.jpg`}
                        alt={activePlayableGame.rewardTitle}
                        className="w-full h-full object-contain bg-slate-950"
                      />
                      <button
                        onClick={() => setIsVideoPlaying(true)}
                        className="absolute inset-0 m-auto w-20 h-20 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-2xl hover:scale-110 transition btn-bubble"
                      >
                        <Play className="w-10 h-10 fill-white ml-1" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Video Control Bar & External YouTube Fallback Option */}
                <div className="p-3 bg-slate-900 rounded-2xl border border-slate-700 text-white flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                      className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold flex items-center gap-1 transition"
                    >
                      {isVideoPlaying ? 'Pause Video ⏸️' : 'Play Video ▶️'}
                    </button>

                    <button
                      onClick={() => {
                        setIsVideoPlaying(false);
                        setTimeout(() => setIsVideoPlaying(true), 200);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Replay 🔄
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Open in YouTube Fallback Button */}
                    <a
                      href={`https://www.youtube.com/watch?v=${activePlayableGame.youtubeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold flex items-center gap-1 transition"
                      title="Open video on YouTube if embedding restricted"
                    >
                      Open in YouTube 📺
                    </a>

                    {/* AI Narration Button */}
                    <button
                      onClick={() => {
                        speechHelper.speak(`${activePlayableGame.rewardTitle}. ${activePlayableGame.rewardDescription}. Enjoy this story video!`, undefined, user.language);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-1 transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> AI Narration 🗣️
                    </button>

                    {/* Subtitles Toggle */}
                    <button
                      onClick={() => setShowSubtitles(!showSubtitles)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition ${
                        showSubtitles ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      Subtitles 💬
                    </button>

                    {/* Fullscreen Button */}
                    <button
                      onClick={() => {
                        const iframe = document.getElementById('story-youtube-iframe');
                        if (iframe && iframe.requestFullscreen) iframe.requestFullscreen();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
                    >
                      Fullscreen ⛶
                    </button>
                  </div>
                </div>

                {/* Subtitles & Story Moral Card */}
                {showSubtitles && (
                  <div className="p-4 bg-gradient-to-r from-amber-50 to-pink-50 rounded-2xl border border-amber-200 space-y-1">
                    <span className="text-xs font-bold text-amber-800 uppercase tracking-wide">Story Moral & Transcript Subtitles</span>
                    <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                      "{activePlayableGame.rewardDescription}"
                    </p>
                  </div>
                )}

                {/* Post-Story Comprehension Quiz */}
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-3">
                  <span className="text-xs font-bold text-emerald-800 uppercase">Post-Story Comprehension Quiz</span>
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={handleFinishGameVictory}
                      className="px-6 py-2.5 rounded-xl bg-emerald-500 text-white font-extrabold text-sm shadow-md hover:bg-emerald-600 flex items-center gap-2"
                    >
                      Complete Quiz & Finish Story 🎉
                    </button>
                  </div>
                </div>

              </div>
            )}

            {/* Footer Control */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Playable Reward Active</span>
              <button
                onClick={() => {
                  speechHelper.stop();
                  setActivePlayableGame(null);
                }}
                className="px-5 py-2 rounded-xl bg-slate-800 text-white font-extrabold text-xs hover:bg-slate-700 transition"
              >
                Return to Reward Dashboard
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

