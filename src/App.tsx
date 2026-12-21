import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Heart,
  LayoutGrid,
  ListChecks,
  MessageCircle,
  Palette,
  User,
} from 'lucide-react';
import {
  BrandConfig,
  applyBrandToDocument,
  loadBrandConfig,
  saveBrandConfig,
} from './config/brand';
import { DEMO_PROFILES } from './data/profiles';
import { INITIAL_USER_ANSWERS, MATCH_QUESTIONS } from './data/questions';
import {
  AppRoute,
  ChatMessage,
  UserAnswer,
  UserOwnProfile,
} from './types';
import { calculateMatchScore } from './utils/match';
import { AuthModal } from './components/AuthModal';
import { BrandLogo } from './components/BrandMark';
import { BrandSettingsModal } from './components/BrandSettingsModal';
import { DiscoverView } from './components/DiscoverView';
import { LandingPage } from './components/LandingPage';
import { LikesView } from './components/LikesView';
import { MatchCelebrationModal } from './components/MatchCelebrationModal';
import { MatchesGridView } from './components/MatchesGridView';
import { MessagesView } from './components/MessagesView';
import { ProfileModal } from './components/ProfileModal';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { QuestionsView } from './components/QuestionsView';

const DEFAULT_USER_PROFILE: UserOwnProfile = {
  name: 'Alex',
  age: 28,
  pronouns: 'they/them',
  location: 'Brooklyn, NY',
  job: 'Product Designer',
  intent: 'Long-term relationship',
  bio: 'Always down for slow Sunday coffee, spontaneous gallery walks, and conversations that forget to check the clock.',
  interests: ['Coffee', 'Architecture', 'Indie Music', 'Photography', 'Hiking', 'Cooking'],
  prompts: [
    {
      question: 'My ideal first date',
      answer: 'Neighborhood bookstore followed by splitting plates somewhere warm.',
    },
  ],
  ageRange: [24, 36],
  maxDistanceKm: 25,
};

const nowTime = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function App() {
  const [brand, setBrand] = useState<BrandConfig>(() => loadBrandConfig());
  const [route, setRoute] = useState<AppRoute>('landing');
  const [brandStudioOpen, setBrandStudioOpen] = useState(false);
  const [authModal, setAuthModal] = useState<'signup' | 'signin' | null>(null);

  const [userProfile, setUserProfile] = useState<UserOwnProfile>(DEFAULT_USER_PROFILE);
  const [userAnswers, setUserAnswers] = useState<Record<string, UserAnswer>>(INITIAL_USER_ANSWERS);

  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set(['maya']));
  const [passedIds, setPassedIds] = useState<Set<string>>(() => new Set());
  const [matchedIds, setMatchedIds] = useState<Set<string>>(() => new Set(['maya']));
  const [sentIntros, setSentIntros] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<{ id: string; action: 'like' | 'pass' }[]>([]);

  const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>({
    maya: [
      {
        id: 'seed-1',
        sender: 'them',
        text: 'Saw you picked slow coffee & deep conversations — I know a tucked-away courtyard cafe with the best cardamom buns.',
        timestamp: '10:14 AM',
        isIntro: true,
      },
    ],
  });
  const [activeChatId, setActiveChatId] = useState<string | null>('maya');
  const [typingId, setTypingId] = useState<string | null>(null);

  const [inspectId, setInspectId] = useState<string | null>(null);
  const [celebrationId, setCelebrationId] = useState<string | null>(null);

  // Sync brand config to document title + CSS vars + localStorage
  useEffect(() => {
    applyBrandToDocument(brand);
    saveBrandConfig(brand);
  }, [brand]);

  const scoredProfiles = useMemo(
    () =>
      DEMO_PROFILES.map((profile) => ({
        profile,
        score: calculateMatchScore(userAnswers, profile, MATCH_QUESTIONS),
      })),
    [userAnswers]
  );

  const deck = useMemo(
    () =>
      scoredProfiles
        .filter(({ profile }) => !likedIds.has(profile.id) && !passedIds.has(profile.id))
        .sort((a, b) => b.score.percent - a.score.percent),
    [scoredProfiles, likedIds, passedIds]
  );

  const matchedProfiles = useMemo(
    () => scoredProfiles.filter(({ profile }) => matchedIds.has(profile.id)),
    [scoredProfiles, matchedIds]
  );

  const likesYouCount = useMemo(
    () => scoredProfiles.filter(({ profile }) => profile.likedMe && !matchedIds.has(profile.id)).length,
    [scoredProfiles, matchedIds]
  );

  const handleQuickAnswer = (questionId: string, optionId: string) => {
    setUserAnswers((prev) => {
      const existing = prev[questionId];
      return {
        ...prev,
        [questionId]: {
          optionId,
          acceptableOptionIds: [optionId],
          importance: existing?.importance ?? 10,
          note: existing?.note,
        },
      };
    });
  };

  const handleUpdateAnswer = (questionId: string, answer: UserAnswer) => {
    setUserAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleLike = (id: string) => {
    const profile = DEMO_PROFILES.find((p) => p.id === id);
    if (!profile) return;

    setLikedIds((prev) => new Set(prev).add(id));
    setPassedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setHistory((prev) => [...prev, { id, action: 'like' }]);

    if (profile.likedMe && !matchedIds.has(id)) {
      setMatchedIds((prev) => new Set(prev).add(id));
      if (profile.introFromThem) {
        setConversations((prev) => ({
          ...prev,
          [id]: prev[id]?.length
            ? prev[id]
            : [
                {
                  id: `intro-from-${id}`,
                  sender: 'them',
                  text: profile.introFromThem!,
                  timestamp: nowTime(),
                  isIntro: true,
                },
              ],
        }));
      }
      setCelebrationId(id);
    }
  };

  const handlePass = (id: string) => {
    setPassedIds((prev) => new Set(prev).add(id));
    setHistory((prev) => [...prev, { id, action: 'pass' }]);
  };

  const handleUndo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((prev) => prev.slice(0, -1));
    if (last.action === 'pass') {
      setPassedIds((prev) => {
        const next = new Set(prev);
        next.delete(last.id);
        return next;
      });
    } else {
      setLikedIds((prev) => {
        const next = new Set(prev);
        next.delete(last.id);
        return next;
      });
    }
  };

  const handleSendMessage = (id: string, text: string, isIntro = false) => {
    const profile = DEMO_PROFILES.find((p) => p.id === id);
    if (!profile) return;

    const msg: ChatMessage = {
      id: `${Date.now()}-me`,
      sender: 'me',
      text,
      timestamp: nowTime(),
      isIntro,
    };

    setConversations((prev) => ({
      ...prev,
      [id]: [...(prev[id] ?? []), msg],
    }));

    // Friendly simulated reply
    setTypingId(id);
    setTimeout(() => {
      const pool = profile.replyPool;
      const replyText = pool[Math.floor(Math.random() * pool.length)];
      setConversations((prev) => ({
        ...prev,
        [id]: [
          ...(prev[id] ?? []),
          {
            id: `${Date.now()}-them`,
            sender: 'them',
            text: replyText,
            timestamp: nowTime(),
          },
        ],
      }));
      setTypingId((curr) => (curr === id ? null : curr));
    }, 1150);
  };

  const handleSendIntro = (id: string, text: string) => {
    setSentIntros((prev) => ({ ...prev, [id]: text }));
    handleLike(id);
    const profile = DEMO_PROFILES.find((p) => p.id === id);
    if (profile?.likedMe) {
      handleSendMessage(id, text, true);
    }
  };

  const openChat = (id: string, firstMessage?: string) => {
    setActiveChatId(id);
    if (firstMessage) {
      handleSendMessage(id, firstMessage);
    }
    setRoute('messages');
  };

  const inspectedItem = scoredProfiles.find((s) => s.profile.id === inspectId) ?? null;
  const celebrationItem = scoredProfiles.find((s) => s.profile.id === celebrationId) ?? null;

  const navItems: { id: AppRoute; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'matches', label: 'Matches', icon: LayoutGrid },
    { id: 'likes', label: 'Likes', icon: Heart, badge: likesYouCount },
    { id: 'messages', label: 'Messages', icon: MessageCircle, badge: matchedProfiles.length },
    { id: 'questions', label: 'Questions', icon: ListChecks },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      {route === 'landing' ? (
        <LandingPage
          brand={brand}
          profiles={DEMO_PROFILES}
          questions={MATCH_QUESTIONS}
          userAnswers={userAnswers}
          onAnswerQuestion={handleQuickAnswer}
          onJoin={() => setAuthModal('signup')}
          onSignIn={() => setAuthModal('signin')}
          onOpenBrandStudio={() => setBrandStudioOpen(true)}
        />
      ) : (
        <div className="min-h-screen bg-[#F5F6FA] flex flex-col pb-20 md:pb-0">
          {/* App Top Bar */}
          <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-black/8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
              <button
                onClick={() => setRoute('landing')}
                className="hover:opacity-85 transition"
                title="Back to landing page"
              >
                <BrandLogo brand={brand} size="md" />
              </button>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setRoute(item.id)}
                      className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-bold transition ${
                        active
                          ? 'bg-brand-soft text-brand-primary'
                          : 'text-[#0B0B14]/65 hover:text-[#0B0B14] hover:bg-black/5'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                      {item.badge !== undefined && item.badge > 0 && (
                        <span
                          className="min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold text-white flex items-center justify-center"
                          style={{ backgroundColor: 'var(--brand-accent)' }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Right Quick Rename */}
              <button
                onClick={() => setBrandStudioOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-black/12 bg-white hover:border-black/30 text-xs font-bold text-[#0B0B14] transition shadow-sm"
                title="Change app name & theme anytime"
              >
                <Palette className="w-3.5 h-3.5 text-brand-accent" />
                <span>Rename</span>
              </button>
            </div>
          </header>

          {/* Active Workspace View */}
          <main className="flex-1">
            {route === 'discover' && (
              <DiscoverView
                deck={deck}
                canUndo={history.length > 0}
                onUndo={handleUndo}
                onLike={handleLike}
                onPass={handlePass}
                onSendIntro={handleSendIntro}
                onResetDeck={() => {
                  setPassedIds(new Set());
                  setLikedIds(new Set(matchedIds));
                }}
                onInspectProfile={setInspectId}
              />
            )}

            {route === 'matches' && (
              <MatchesGridView
                profiles={scoredProfiles}
                likedIds={likedIds}
                matchedIds={matchedIds}
                onLike={handleLike}
                onInspectProfile={setInspectId}
              />
            )}

            {route === 'likes' && (
              <LikesView
                profiles={scoredProfiles}
                likedIds={likedIds}
                matchedIds={matchedIds}
                sentIntros={sentIntros}
                onLike={handleLike}
                onMessage={(id) => openChat(id)}
                onInspectProfile={setInspectId}
              />
            )}

            {route === 'messages' && (
              <MessagesView
                matchedProfiles={matchedProfiles}
                conversations={conversations}
                activeChatId={activeChatId}
                typingId={typingId}
                onSelectChat={setActiveChatId}
                onSendMessage={handleSendMessage}
                onInspectProfile={setInspectId}
              />
            )}

            {route === 'questions' && (
              <QuestionsView
                questions={MATCH_QUESTIONS}
                userAnswers={userAnswers}
                onUpdateAnswer={handleUpdateAnswer}
              />
            )}

            {route === 'profile' && (
              <ProfileSettingsView
                brand={brand}
                profile={userProfile}
                answeredCount={Object.keys(userAnswers).length}
                totalQuestions={MATCH_QUESTIONS.length}
                onUpdateProfile={setUserProfile}
                onOpenBrandStudio={() => setBrandStudioOpen(true)}
                onBackToLanding={() => setRoute('landing')}
              />
            )}
          </main>

          {/* Mobile Bottom Navigation */}
          <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-black/8 px-2 py-2 flex items-center justify-around shadow-lg">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setRoute(item.id)}
                  className={`relative flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-bold transition ${
                    active ? 'text-brand-primary' : 'text-[#0B0B14]/50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className="absolute top-0.5 right-1.5 w-2 h-2 rounded-full"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Global Modals */}
      <BrandSettingsModal
        open={brandStudioOpen}
        brand={brand}
        onChange={setBrand}
        onClose={() => setBrandStudioOpen(false)}
      />

      <AuthModal
        open={authModal !== null}
        mode={authModal ?? 'signup'}
        brand={brand}
        userProfile={userProfile}
        onClose={() => setAuthModal(null)}
        onComplete={(patch) => {
          if (patch) setUserProfile((prev) => ({ ...prev, ...patch }));
          setAuthModal(null);
          setRoute('discover');
        }}
      />

      <ProfileModal
        profile={inspectedItem?.profile ?? null}
        score={inspectedItem?.score ?? null}
        isLiked={inspectId ? likedIds.has(inspectId) : false}
        isMatched={inspectId ? matchedIds.has(inspectId) : false}
        onClose={() => setInspectId(null)}
        onLike={handleLike}
        onPass={handlePass}
        onSendIntro={handleSendIntro}
        onMessage={(id) => openChat(id)}
      />

      <MatchCelebrationModal
        profile={celebrationItem?.profile ?? null}
        score={celebrationItem?.score ?? null}
        userProfile={userProfile}
        brand={brand}
        onClose={() => setCelebrationId(null)}
        onStartChat={openChat}
      />
    </>
  );
}
