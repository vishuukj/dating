import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  AlertTriangle,
  Compass,
  Heart,
  LayoutGrid,
  ListChecks,
  Loader2,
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
  DbMessageRow,
  deleteSwipe,
  fetchWorkspaceData,
  formatMessageTime,
  recordSwipe,
  sendMessageToMatch,
  updateMyProfileInDb,
  uploadAvatarPhoto,
  upsertMyAnswer,
} from './lib/api';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  AppRoute,
  ChatMessage,
  DatingProfile,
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

  // Supabase auth state
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [syncLoading, setSyncLoading] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);

  // Live vs Demo mode
  const isLive = Boolean(session?.user && isSupabaseConfigured && supabase);

  // App state
  const [userProfile, setUserProfile] = useState<UserOwnProfile>(DEFAULT_USER_PROFILE);
  const [myPhotos, setMyPhotos] = useState<string[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, UserAnswer>>(INITIAL_USER_ANSWERS);
  const [profilesList, setProfilesList] = useState<DatingProfile[]>(DEMO_PROFILES);

  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set(['maya']));
  const [passedIds, setPassedIds] = useState<Set<string>>(() => new Set());
  const [matchedIds, setMatchedIds] = useState<Set<string>>(() => new Set(['maya']));
  const [matchIdByUserId, setMatchIdByUserId] = useState<Record<string, string>>({});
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

  const profileSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync brand config to document title + CSS vars + localStorage
  useEffect(() => {
    applyBrandToDocument(brand);
    saveBrandConfig(brand);
  }, [brand]);

  // Helper to reset back to local demo data
  const resetToDemoState = useCallback(() => {
    setUserProfile(DEFAULT_USER_PROFILE);
    setMyPhotos([]);
    setUserAnswers(INITIAL_USER_ANSWERS);
    setProfilesList(DEMO_PROFILES);
    setLikedIds(new Set(['maya']));
    setPassedIds(new Set());
    setMatchedIds(new Set(['maya']));
    setMatchIdByUserId({});
    setSentIntros({});
    setHistory([]);
    setConversations({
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
    setActiveChatId('maya');
    setBackendError(null);
  }, []);

  // Load real Supabase workspace for signed-in user
  const loadLiveWorkspace = useCallback(async (userId: string) => {
    setSyncLoading(true);
    setBackendError(null);
    try {
      const data = await fetchWorkspaceData(userId);
      setUserProfile(data.myProfile);
      setMyPhotos(data.myPhotos);
      setUserAnswers(data.myAnswers);
      setProfilesList(data.otherProfiles);
      setLikedIds(data.likedIds);
      setPassedIds(data.passedIds);
      setMatchedIds(data.matchedIds);
      setMatchIdByUserId(data.matchIdByUserId);
      setSentIntros(data.sentIntros);
      setConversations(data.conversations);
      setHistory([]);
      const firstMatched = Array.from(data.matchedIds)[0] ?? null;
      setActiveChatId(firstMatched);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load data from Supabase.';
      setBackendError(
        msg.includes('does not exist')
          ? 'Database tables not found yet. Run supabase/schema.sql in your Supabase SQL Editor, then refresh.'
          : msg
      );
    } finally {
      setSyncLoading(false);
    }
  }, []);

  // Subscribe to Supabase Auth session changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthReady(true);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
      if (data.session?.user) {
        loadLiveWorkspace(data.session.user.id);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        loadLiveWorkspace(nextSession.user.id);
      } else {
        resetToDemoState();
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [loadLiveWorkspace, resetToDemoState]);

  // Realtime subscriptions for incoming matches & messages
  const matchIdByUserIdRef = useRef(matchIdByUserId);
  matchIdByUserIdRef.current = matchIdByUserId;

  useEffect(() => {
    if (!isLive || !supabase || !session?.user) return;
    const myId = session.user.id;

    const channel = supabase
      .channel(`kindred-live-${myId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'matches' },
        (payload) => {
          const row = payload.new as { id: string; user_a: string; user_b: string };
          if (row.user_a !== myId && row.user_b !== myId) return;
          const otherId = row.user_a === myId ? row.user_b : row.user_a;
          setMatchedIds((prev) => new Set(prev).add(otherId));
          setMatchIdByUserId((prev) => ({ ...prev, [otherId]: row.id }));
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const row = payload.new as DbMessageRow;
          const entry = Object.entries(matchIdByUserIdRef.current).find(
            ([, mId]) => mId === row.match_id
          );
          if (!entry) return;
          const otherId = entry[0];
          setConversations((prev) => {
            const existing = prev[otherId] ?? [];
            if (existing.some((m) => m.id === row.id)) return prev;
            return {
              ...prev,
              [otherId]: [
                ...existing,
                {
                  id: row.id,
                  sender: row.sender_id === myId ? 'me' : 'them',
                  text: row.text,
                  timestamp: formatMessageTime(row.created_at),
                  isIntro: row.is_intro,
                },
              ],
            };
          });
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [isLive, session?.user]);

  const scoredProfiles = useMemo(
    () =>
      profilesList.map((profile) => ({
        profile,
        score: calculateMatchScore(userAnswers, profile, MATCH_QUESTIONS),
      })),
    [profilesList, userAnswers]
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
    () =>
      scoredProfiles.filter(({ profile }) => profile.likedMe && !matchedIds.has(profile.id))
        .length,
    [scoredProfiles, matchedIds]
  );

  const handleQuickAnswer = (questionId: string, optionId: string) => {
    const existing = userAnswers[questionId];
    const nextAns: UserAnswer = {
      optionId,
      acceptableOptionIds: [optionId],
      importance: existing?.importance ?? 10,
      note: existing?.note,
    };
    setUserAnswers((prev) => ({ ...prev, [questionId]: nextAns }));
    if (isLive && session?.user) {
      upsertMyAnswer(session.user.id, questionId, nextAns).catch((err) =>
        setBackendError(err instanceof Error ? err.message : 'Failed to save answer.')
      );
    }
  };

  const handleUpdateAnswer = (questionId: string, answer: UserAnswer) => {
    setUserAnswers((prev) => ({ ...prev, [questionId]: answer }));
    if (isLive && session?.user) {
      upsertMyAnswer(session.user.id, questionId, answer).catch((err) =>
        setBackendError(err instanceof Error ? err.message : 'Failed to save answer.')
      );
    }
  };

  const handleUpdateProfile = (next: UserOwnProfile) => {
    setUserProfile(next);
    if (!isLive || !session?.user) return;
    if (profileSaveTimer.current) clearTimeout(profileSaveTimer.current);
    const uid = session.user.id;
    profileSaveTimer.current = setTimeout(() => {
      updateMyProfileInDb(uid, next).catch((err) =>
        setBackendError(err instanceof Error ? err.message : 'Failed to save profile.')
      );
    }, 500);
  };

  const handleUploadPhoto = async (file: File) => {
    if (!isLive || !session?.user) return;
    const url = await uploadAvatarPhoto(session.user.id, file);
    const nextPhotos = [url, ...myPhotos.filter((p) => p !== url)];
    setMyPhotos(nextPhotos);
    await updateMyProfileInDb(session.user.id, userProfile, nextPhotos);
  };

  const handleLike = async (id: string, introText?: string) => {
    const profile = profilesList.find((p) => p.id === id);
    if (!profile) return;

    setLikedIds((prev) => new Set(prev).add(id));
    setPassedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setHistory((prev) => [...prev, { id, action: 'like' }]);

    if (isLive && session?.user) {
      try {
        const result = await recordSwipe(session.user.id, id, 'like', introText);
        if (result.matched && result.matchId) {
          setMatchedIds((prev) => new Set(prev).add(id));
          setMatchIdByUserId((prev) => ({ ...prev, [id]: result.matchId! }));
          setCelebrationId(id);
          // Refresh messages for any intros created by the database trigger
          loadLiveWorkspace(session.user.id);
        }
      } catch (err) {
        setBackendError(err instanceof Error ? err.message : 'Failed to record like.');
      }
      return;
    }

    // Demo fallback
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

  const handlePass = async (id: string) => {
    setPassedIds((prev) => new Set(prev).add(id));
    setHistory((prev) => [...prev, { id, action: 'pass' }]);

    if (isLive && session?.user) {
      try {
        await recordSwipe(session.user.id, id, 'pass');
      } catch (err) {
        setBackendError(err instanceof Error ? err.message : 'Failed to record pass.');
      }
    }
  };

  const handleUndo = async () => {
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

    if (isLive && session?.user) {
      try {
        await deleteSwipe(session.user.id, last.id);
      } catch (err) {
        setBackendError(err instanceof Error ? err.message : 'Failed to undo swipe.');
      }
    }
  };

  const handleSendMessage = async (id: string, text: string, isIntro = false) => {
    const profile = profilesList.find((p) => p.id === id);
    if (!profile) return;

    if (isLive && session?.user) {
      const matchId = matchIdByUserId[id];
      if (!matchId) return;
      try {
        const saved = await sendMessageToMatch(matchId, session.user.id, text, isIntro);
        setConversations((prev) => {
          const existing = prev[id] ?? [];
          if (existing.some((m) => m.id === saved.id)) return prev;
          return {
            ...prev,
            [id]: [
              ...existing,
              {
                id: saved.id,
                sender: 'me',
                text: saved.text,
                timestamp: formatMessageTime(saved.created_at),
                isIntro: saved.is_intro,
              },
            ],
          };
        });
      } catch (err) {
        setBackendError(err instanceof Error ? err.message : 'Failed to send message.');
      }
      return;
    }

    // Demo simulated reply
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

    setTypingId(id);
    setTimeout(() => {
      const pool = profile.replyPool;
      if (pool.length === 0) {
        setTypingId(null);
        return;
      }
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

  const handleSendIntro = async (id: string, text: string) => {
    setSentIntros((prev) => ({ ...prev, [id]: text }));
    await handleLike(id, text);
    if (!isLive) {
      const profile = profilesList.find((p) => p.id === id);
      if (profile?.likedMe) {
        handleSendMessage(id, text, true);
      }
    }
  };

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    resetToDemoState();
    setRoute('landing');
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

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6FA]">
        <Loader2 className="w-7 h-7 animate-spin text-brand-primary" />
      </div>
    );
  }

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
          onSignIn={() => (session?.user ? setRoute('discover') : setAuthModal('signin'))}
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

              {/* Right Quick Rename + Status */}
              <div className="flex items-center gap-2">
                {!isLive && isSupabaseConfigured && (
                  <button
                    onClick={() => setAuthModal('signin')}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100 transition"
                  >
                    Demo · Sign in
                  </button>
                )}
                <button
                  onClick={() => setBrandStudioOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-black/12 bg-white hover:border-black/30 text-xs font-bold text-[#0B0B14] transition shadow-sm"
                  title="Change app name & theme anytime"
                >
                  <Palette className="w-3.5 h-3.5 text-brand-accent" />
                  <span>Rename</span>
                </button>
              </div>
            </div>
          </header>

          {/* Backend Setup / Error Banner */}
          {backendError && (
            <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-4">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs font-semibold text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <div className="flex-1">{backendError}</div>
                <button
                  onClick={() => setBackendError(null)}
                  className="text-amber-700 hover:underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Active Workspace View */}
          <main className="flex-1">
            {syncLoading ? (
              <div className="py-24 flex flex-col items-center justify-center gap-3 text-sm font-semibold text-[#0B0B14]/60">
                <Loader2 className="w-7 h-7 animate-spin text-brand-primary" />
                Syncing your live matches from Supabase...
              </div>
            ) : (
              <>
                {route === 'discover' && (
                  <DiscoverView
                    deck={deck}
                    canUndo={history.length > 0}
                    onUndo={handleUndo}
                    onLike={(id) => handleLike(id)}
                    onPass={handlePass}
                    onSendIntro={handleSendIntro}
                    onResetDeck={() => {
                      setPassedIds(new Set());
                      if (!isLive) setLikedIds(new Set(matchedIds));
                    }}
                    onInspectProfile={setInspectId}
                  />
                )}

                {route === 'matches' && (
                  <MatchesGridView
                    profiles={scoredProfiles}
                    likedIds={likedIds}
                    matchedIds={matchedIds}
                    onLike={(id) => handleLike(id)}
                    onInspectProfile={setInspectId}
                  />
                )}

                {route === 'likes' && (
                  <LikesView
                    profiles={scoredProfiles}
                    likedIds={likedIds}
                    matchedIds={matchedIds}
                    sentIntros={sentIntros}
                    onLike={(id) => handleLike(id)}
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
                    onSendMessage={(id, text) => handleSendMessage(id, text)}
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
                    photos={myPhotos}
                    isLiveBackend={isLive}
                    userEmail={session?.user?.email}
                    answeredCount={Object.keys(userAnswers).length}
                    totalQuestions={MATCH_QUESTIONS.length}
                    onUpdateProfile={handleUpdateProfile}
                    onUploadPhoto={isLive ? handleUploadPhoto : undefined}
                    onSignOut={isLive ? handleSignOut : undefined}
                    onOpenBrandStudio={() => setBrandStudioOpen(true)}
                    onBackToLanding={() => setRoute('landing')}
                  />
                )}
              </>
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
        onSwitchMode={(m) => setAuthModal(m)}
        onDemoEnter={(patch) => {
          if (patch) setUserProfile((prev) => ({ ...prev, ...patch }));
          setAuthModal(null);
          setRoute('discover');
        }}
        onAuthSuccess={() => {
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
        onLike={(id) => handleLike(id)}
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
