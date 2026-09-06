import React, { useState, useEffect } from 'react';
import { ParentUser, SessionCategory, SessionReport, EmotionType, SupportedLanguage } from './types';
import { FloatingBackground } from './components/FloatingBackground';
import { LoadingScreen } from './components/LoadingScreen';
import { AuthModal } from './components/AuthModal';
import { HeaderNavbar } from './components/HeaderNavbar';
import { HomePage } from './components/HomePage';
import { LiveSessionModal } from './components/LiveSessionModal';
import { SessionReportModal } from './components/SessionReportModal';
import { RewardStoreModal } from './components/RewardStoreModal';
import { ParentDashboardModal } from './components/ParentDashboardModal';
import { DigitalColoringModal } from './components/DigitalColoringModal';
import { FloatingNavbar, ActiveTab } from './components/FloatingNavbar';
import { DashboardSpeechTherapy } from './components/DashboardSpeechTherapy';
import { DashboardRewardAdventure } from './components/DashboardRewardAdventure';
import { DashboardGrowthProgress } from './components/DashboardGrowthProgress';
import { speechHelper } from './utils/speechSynth';

const SESSION_STAR_REWARDS: Record<SessionCategory, number> = {
  pronunciation: 5,
  alphabet: 5,
  listening: 4,
  'bedtime-stories': 6,
  'good-habits': 5,
  'animal-recognition': 5,
  'emotion-recognition': 5,
  'object-recognition': 5,
  'memory-games': 3,
  'color-recognition': 4,
  'shape-recognition': 4,
  counting: 5,
  relax: 5
};

export const App: React.FC = () => {
  // App view state: 'loading' | 'auth' | 'home'
  const [viewState, setViewState] = useState<'loading' | 'auth' | 'home'>('loading');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard1');

  const [user, setUser] = useState<ParentUser | null>(() => {
    try {
      const saved = localStorage.getItem('kidbloom_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Modal active states
  const [activeSessionCategory, setActiveSessionCategory] = useState<SessionCategory | null>(null);
  const [activeReport, setActiveReport] = useState<SessionReport | null>(null);
  const [showStore, setShowStore] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showColoring, setShowColoring] = useState(false);

  // Stop narration immediately when switching tabs or views
  const handleSelectTab = (tab: ActiveTab) => {
    speechHelper.stop();
    setActiveTab(tab);
  };

  // Save user profile to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('kidbloom_user', JSON.stringify(user));
    }
  }, [user]);

  const handleLoadingComplete = () => {
    if (user) {
      checkAndUpdateDailyStreak(user);
      setViewState('home');
    } else {
      setViewState('auth');
    }
  };

  const checkAndUpdateDailyStreak = (currentUser: ParentUser) => {
    const todayStr = new Date().toISOString().split('T')[0];
    if (currentUser.lastLoginDate !== todayStr) {
      const updatedUser: ParentUser = {
        ...currentUser,
        streakCount: currentUser.streakCount + 1,
        lastLoginDate: todayStr
      };
      setUser(updatedUser);
    }
  };

  const handleLoginSuccess = (loggedInUser: ParentUser) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const updatedUser: ParentUser = {
      ...loggedInUser,
      lastLoginDate: todayStr,
      streakCount: loggedInUser.streakCount === 0 ? 1 : loggedInUser.streakCount
    };
    setUser(updatedUser);
    setViewState('home');
  };

  const handleLogout = () => {
    speechHelper.stop();
    setUser(null);
    localStorage.removeItem('kidbloom_user');
    setViewState('auth');
  };

  const handleLanguageChange = (lang: SupportedLanguage) => {
    if (!user) return;
    setUser({
      ...user,
      language: lang
    });
  };

  const handleLaunchSession = (category: SessionCategory) => {
    speechHelper.stop();
    setActiveSessionCategory(category);
  };

  const handleCompleteSession = (
    score: number,
    words: string[],
    emotions: Record<string, number>
  ) => {
    if (!user || !activeSessionCategory) return;
    const starsEarned = SESSION_STAR_REWARDS[activeSessionCategory] || 5;

    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newHistoryItem = {
      id: Date.now().toString(),
      date: todayStr,
      time: timeStr,
      moduleId: activeSessionCategory,
      moduleTitle: activeSessionCategory.replace('-', ' ').toUpperCase(),
      starsEarned,
      completionPercent: 100,
      durationSeconds: 300,
      pronunciationScore: Math.round(words.length * 9),
      emotionDetected: 'Happy',
      result: 'Completed' as const
    };

    const updatedUser: ParentUser = {
      ...user,
      stars: user.stars + starsEarned,
      completedSessionIds: Array.from(new Set([...user.completedSessionIds, activeSessionCategory])),
      sessionHistory: [newHistoryItem, ...(user.sessionHistory || [])]
    };
    setUser(updatedUser);

    const report: SessionReport = {
      sessionId: Date.now().toString(),
      sessionTitle: activeSessionCategory.replace('-', ' ').toUpperCase(),
      date: new Date().toLocaleDateString(),
      starsEarned,
      wordsPracticed: words,
      correctPronunciationCount: Math.round(words.length * 0.9),
      needsImprovementWords: words.slice(0, 1),
      listeningScorePercent: 95,
      attentionLevelPercent: 92,
      detectedEmotions: emotions,
      primaryEmotion: 'Happy',
      aiSuggestions: [
        `Excellent pronunciation performance by ${user.child.name}!`,
        `Engaged continuously throughout the ${activeSessionCategory} session.`,
        `Enjoyed interactive voice exercises with AI Teddy Teacher.`
      ]
    };

    setActiveSessionCategory(null);
    setActiveReport(report);
  };

  const handleCompleteDashboard2Module = (starsEarned: number, moduleId: string) => {
    if (!user) return;
    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newHistoryItem = {
      id: Date.now().toString(),
      date: todayStr,
      time: timeStr,
      moduleId,
      moduleTitle: moduleId.replace('-', ' ').toUpperCase(),
      starsEarned,
      completionPercent: 100,
      durationSeconds: 300,
      pronunciationScore: 94,
      emotionDetected: 'Happy',
      result: 'Completed' as const
    };

    setUser({
      ...user,
      stars: user.stars + starsEarned,
      completedSessionIds: Array.from(new Set([...user.completedSessionIds, moduleId])),
      sessionHistory: [newHistoryItem, ...(user.sessionHistory || [])]
    });
  };

  const handleSpendStars = (cost: number) => {
    if (!user) return;
    setUser({
      ...user,
      stars: Math.max(0, user.stars - cost)
    });
  };

  const handleUnlockReward = (rewardId: string, cost: number) => {
    if (!user) return;
    setUser({
      ...user,
      stars: Math.max(0, user.stars - cost),
      unlockedRewards: [...user.unlockedRewards, rewardId]
    });
  };

  return (
    <div className="relative min-h-screen font-sans text-slate-800 bg-gradient-to-b from-pastel-cream via-pastel-yellow to-pastel-blue overflow-x-hidden">
      
      {/* Continuously Floating Background Elements */}
      <FloatingBackground />

      {/* View Router */}
      {viewState === 'loading' && (
        <LoadingScreen onComplete={handleLoadingComplete} />
      )}

      {viewState === 'auth' && (
        <AuthModal onLoginSuccess={handleLoginSuccess} />
      )}

      {viewState === 'home' && user && (
        <div className="relative z-10 min-h-screen flex flex-col">
          <HeaderNavbar
            user={user}
            onOpenStore={() => {
              speechHelper.stop();
              setShowStore(true);
            }}
            onOpenDashboard={() => {
              speechHelper.stop();
              setShowDashboard(true);
            }}
            onLogout={handleLogout}
            onLanguageChange={handleLanguageChange}
          />

          <main className="flex-1 pb-24">
            {/* Dashboard 1: Core Therapy Hub */}
            {activeTab === 'dashboard1' && (
              <HomePage
                user={user}
                onLaunchSession={handleLaunchSession}
                onOpenStore={() => setShowStore(true)}
                onOpenDashboard={() => setShowDashboard(true)}
              />
            )}

            {/* Dashboard 2: Advanced Speech & Communication */}
            {activeTab === 'dashboard2' && (
              <DashboardSpeechTherapy
                user={user}
                onCompleteModule={handleCompleteDashboard2Module}
                onTeddySpeak={(text: string) => speechHelper.speak(text, undefined, user.language)}
              />
            )}

            {/* Dashboard 3: Reward Adventure */}
            {activeTab === 'dashboard3' && (
              <DashboardRewardAdventure
                user={user}
                onSpendStars={handleSpendStars}
                onTeddySpeak={(text: string) => speechHelper.speak(text, undefined, user.language)}
              />
            )}

            {/* Dashboard 4: Growth & Progress Dashboard */}
            {activeTab === 'dashboard4' && (
              <DashboardGrowthProgress user={user} />
            )}
          </main>

          {/* Floating Transparent Glass Navigation Bar */}
          <FloatingNavbar
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onRequestParentControl={() => {
              speechHelper.stop();
              setShowDashboard(true);
            }}
          />

          {/* Active Session Modal */}
          {activeSessionCategory && (
            <LiveSessionModal
              user={user}
              category={activeSessionCategory}
              onClose={() => {
                speechHelper.stop();
                setActiveSessionCategory(null);
              }}
              onCompleteSession={handleCompleteSession}
            />
          )}

          {/* Session Report Modal */}
          {activeReport && (
            <SessionReportModal
              report={activeReport}
              user={user}
              onClose={() => setActiveReport(null)}
            />
          )}

          {/* Reward Store Modal */}
          {showStore && (
            <RewardStoreModal
              user={user}
              onClose={() => setShowStore(false)}
              onUnlockReward={handleUnlockReward}
              onOpenColoring={() => setShowColoring(true)}
            />
          )}

          {/* Parent Control Center Modal */}
          {showDashboard && (
            <ParentDashboardModal
              user={user}
              onClose={() => setShowDashboard(false)}
              onOpenStore={() => {
                setShowDashboard(false);
                setShowStore(true);
              }}
            />
          )}

          {/* Digital Coloring Book Modal */}
          {showColoring && (
            <DigitalColoringModal
              onClose={() => setShowColoring(false)}
            />
          )}
        </div>
      )}

    </div>
  );
};

export default App;
