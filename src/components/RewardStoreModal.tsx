import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { StoreReward, ParentUser } from '../types';
import { MascotMelon } from './MascotMelon';
import { MascotTeddy } from './MascotTeddy';
import { soundFX } from '../utils/soundEffects';
import { speechHelper } from '../utils/speechSynth';
import { t } from '../utils/language';
import { Star, Lock, CheckCircle2, Sparkles, X, Play, RotateCcw, Volume2 } from 'lucide-react';

interface RewardStoreModalProps {
  user: ParentUser;
  onClose: () => void;
  onUnlockReward: (rewardId: string, cost: number) => void;
  onOpenColoring: () => void;
}

const STORE_REWARDS: StoreReward[] = [
  {
    id: 'mystery-story-1',
    titleKey: 'panchatantra-tales',
    costStars: 4,
    icon: '📚',
    category: 'indian-culture',
    descriptionKey: 'Panchatantra Animal Moral Tale with Animated Narration',
    youtubeId: '5Fm_ZC_AjdQ'
  },
  {
    id: 'mystery-candy',
    titleKey: 'candy-pack',
    costStars: 3,
    icon: '🍬',
    category: 'celebration',
    descriptionKey: 'Rainbow Candy Rain & Lollipop Shower Celebration',
    youtubeId: 'gzN3wTYVeoE'
  },
  {
    id: 'mystery-coloring',
    titleKey: 'coloring-sheet',
    costStars: 5,
    icon: '🎨',
    category: 'activities',
    descriptionKey: 'Digital Painting & Coloring Canvas with Panda'
  },
  {
    id: 'mystery-isro',
    titleKey: 'isro-chandrayaan',
    costStars: 6,
    icon: '🚀',
    category: 'indian-culture',
    descriptionKey: 'ISRO Chandrayaan Moon Quest Space Story',
    youtubeId: 'rX1JIlHARa0'
  },
  {
    id: 'mystery-festivals',
    titleKey: 'festival-diwali-holi',
    costStars: 4,
    icon: '🪔',
    category: 'indian-culture',
    descriptionKey: 'Diwali & Holi Colors Festival Video',
    youtubeId: 'rH8xIXh6wHM'
  },
  {
    id: 'mystery-yoga',
    titleKey: 'yoga-for-kids',
    costStars: 5,
    icon: '🧘',
    category: 'indian-culture',
    descriptionKey: 'Playful Kids Animal Yoga Poses & Asanas',
    youtubeId: 'ErmHGFMRtm0'
  }
];

export const RewardStoreModal: React.FC<RewardStoreModalProps> = ({
  user,
  onClose,
  onUnlockReward,
  onOpenColoring
}) => {
  const [openingRewardId, setOpeningRewardId] = useState<string | null>(null);
  const [revealedReward, setRevealedReward] = useState<StoreReward | null>(null);

  const handleOpenMysteryBox = (reward: StoreReward) => {
    if (user.stars < reward.costStars) {
      soundFX.playPop();
      alert(`You need ${reward.costStars} stars to open this Mystery Box! Complete daily sessions to earn stars! ⭐`);
      return;
    }

    soundFX.playTeddyLaugh();
    setOpeningRewardId(reward.id);

    // Opening animation sequence (shake box -> sparkles -> confetti)
    setTimeout(() => {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.5 }
      });
      soundFX.playSuccessFanfare();
      onUnlockReward(reward.id, reward.costStars);
      setOpeningRewardId(null);
      setRevealedReward(reward);

      speechHelper.speak(`Wow! You unlocked a surprise! Excellent work ${user.child.name}!`, undefined, user.language);
    }, 2200);
  };

  const handleView = (reward: StoreReward) => {
    soundFX.playPop();
    if (reward.id === 'mystery-coloring') {
      onOpenColoring();
    } else {
      setRevealedReward(reward);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md select-none overflow-y-auto">
      <div className="w-full max-w-4xl bg-gradient-to-b from-pastel-pink via-white to-pastel-yellow rounded-3xl p-6 shadow-2xl border-4 border-white relative overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4 border-slate-200">
          <div className="flex items-center gap-3">
            <MascotMelon size={48} animate={false} />
            <div>
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <span>🧸 Toy Shop Mystery Boxes</span>
                <Sparkles className="w-5 h-5 text-amber-500 fill-amber-400" />
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                Tap Mystery Boxes to unlock surprise rewards with your stars!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-extrabold text-sm shadow-xs">
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-400 star-shine" />
              <span>{user.stars} {t('stars', user.language)}</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mystery Box Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto p-2 my-4">
          {STORE_REWARDS.map((reward) => {
            const isUnlocked = user.unlockedRewards.includes(reward.id);
            const isOpening = openingRewardId === reward.id;

            return (
              <div
                key={reward.id}
                className={`p-5 rounded-3xl border-4 transition flex flex-col justify-between items-center text-center ${
                  isUnlocked
                    ? 'bg-emerald-50 border-emerald-300 shadow-sm'
                    : 'bg-white border-amber-200 hover:shadow-lg'
                }`}
              >
                {/* Shaking Mystery Box Icon */}
                <div className={`text-6xl my-3 p-3 bg-amber-50 rounded-3xl border-2 border-amber-200 ${
                  isOpening ? 'animate-bounce text-7xl scale-125 duration-300' : 'animate-float-item'
                }`}>
                  {isUnlocked ? '🎉' : '🎁'}
                </div>

                <h3 className="font-extrabold text-slate-800 text-base leading-snug">
                  {isUnlocked ? t(reward.titleKey, user.language) : '🎁 Mystery Box Surprise'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {isUnlocked ? reward.descriptionKey : 'Unlock to reveal surprise story, video or game!'}
                </p>

                <div className="mt-4 w-full">
                  {isUnlocked ? (
                    <button
                      onClick={() => handleView(reward)}
                      className="w-full py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm hover:bg-emerald-600 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Open Surprise ✨
                    </button>
                  ) : (
                    <button
                      onClick={() => handleOpenMysteryBox(reward)}
                      disabled={user.stars < reward.costStars || isOpening}
                      className={`w-full py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                        user.stars >= reward.costStars
                          ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 text-slate-900 shadow-md hover:scale-[1.03] btn-bubble'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {isOpening ? (
                        <span className="animate-pulse">Opening Mystery Box... 🎁</span>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          Open Mystery Box ({reward.costStars} Stars) ⭐
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Revealed Surprise Reward Modal */}
        {revealedReward && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/85 backdrop-blur-md">
            <div className="w-full max-w-2xl bg-white rounded-3xl p-6 text-center shadow-2xl relative border-4 border-amber-300 max-h-[90vh] flex flex-col space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-xl font-extrabold text-slate-800">{t(revealedReward.titleKey, user.language)}</h3>
                <button
                  onClick={() => setRevealedReward(null)}
                  className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs font-semibold text-slate-600">{revealedReward.descriptionKey}</p>

              {revealedReward.youtubeId ? (
                <div className="space-y-3">
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden shadow-xl border-2 border-slate-800 bg-black">
                    <iframe
                      className="w-full h-full border-0"
                      src={`https://www.youtube.com/embed/${revealedReward.youtubeId}?autoplay=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
                      title={t(revealedReward.titleKey, user.language)}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    <a
                      href={`https://www.youtube.com/watch?v=${revealedReward.youtubeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs transition flex items-center gap-1.5 shadow-md"
                    >
                      Open in YouTube 📺
                    </a>

                    <button
                      onClick={() => {
                        speechHelper.speak(`${t(revealedReward.titleKey, user.language)}. ${revealedReward.descriptionKey}. Enjoy your unlocked reward!`, undefined, user.language);
                      }}
                      className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs transition flex items-center gap-1.5 shadow-md"
                    >
                      <Volume2 className="w-4 h-4" /> AI Narration 🗣️
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-4">
                  <MascotTeddy isSpeaking={true} size={100} className="my-2 mx-auto" />
                  <span className="text-6xl animate-bounce inline-block my-2">🎉</span>
                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs font-bold text-amber-900 my-4">
                    ✨ "Wow! You unlocked a surprise! Excellent work! Keep learning!"
                  </div>
                </div>
              )}

              <button
                onClick={() => setRevealedReward(null)}
                className="w-full py-3 rounded-2xl bg-slate-800 text-white font-extrabold text-xs hover:bg-slate-700 transition"
              >
                Close Reward ✨
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
