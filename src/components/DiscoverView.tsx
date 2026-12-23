import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Heart,
  Info,
  MapPin,
  RotateCcw,
  Send,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { DatingProfile, MatchScore } from '../types';

interface DiscoverViewProps {
  deck: { profile: DatingProfile; score: MatchScore }[];
  canUndo: boolean;
  onUndo: () => void;
  onLike: (id: string) => void;
  onPass: (id: string) => void;
  onSendIntro: (id: string, text: string) => void;
  onResetDeck: () => void;
  onInspectProfile: (id: string) => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  deck,
  canUndo,
  onUndo,
  onLike,
  onPass,
  onSendIntro,
  onResetDeck,
  onInspectProfile,
}) => {
  const [introOpen, setIntroOpen] = useState(false);
  const [introText, setIntroText] = useState('');
  const [exitAnim, setExitAnim] = useState<'left' | 'right' | null>(null);

  const current = deck[0];

  const triggerAction = (type: 'like' | 'pass') => {
    if (!current || exitAnim) return;
    setIntroOpen(false);
    setExitAnim(type === 'like' ? 'right' : 'left');
    setTimeout(() => {
      if (type === 'like') onLike(current.profile.id);
      else onPass(current.profile.id);
      setExitAnim(null);
    }, 210);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        !current
      )
        return;
      if (e.key === 'ArrowLeft') triggerAction('pass');
      if (e.key === 'ArrowRight') triggerAction('like');
      if (e.key === 'i' || e.key === 'I') onInspectProfile(current.profile.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, exitAnim]);

  if (!current) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center px-6">
        <div className="w-16 h-16 rounded-3xl bg-brand-soft text-brand-primary flex items-center justify-center mx-auto mb-5">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="font-display text-3xl font-extrabold text-[#0B0B14]">
          You’re all caught up!
        </h2>
        <p className="text-[#0B0B14]/60 mt-2 text-sm leading-relaxed">
          You’ve reviewed everyone in your current DoubleTake stack. Answer more compatibility questions to sharpen your scores or reset the demo deck.
        </p>
        <button
          onClick={onResetDeck}
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-primary text-white text-sm font-bold shadow-pop transition"
        >
          <RotateCcw className="w-4 h-4" />
          Review Profiles Again
        </button>
      </div>
    );
  }

  const { profile, score } = current;
  const topAligned = score.breakdown.filter((b) => b.status === 'aligned').slice(0, 2);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B0B14]">
            DoubleTake
          </h1>
          <p className="text-xs sm:text-sm text-[#0B0B14]/55">
            {deck.length} {deck.length === 1 ? 'person' : 'people'} ready to discover · Use ← / → keys
          </p>
        </div>
        {canUndo && (
          <button
            onClick={onUndo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-black/12 text-xs font-bold text-[#0B0B14]/75 hover:border-black/30 shadow-sm transition"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
        )}
      </div>

      {/* Main Split Card */}
      <div
        className={`bg-white rounded-[2rem] shadow-card border border-black/5 overflow-hidden grid lg:grid-cols-12 transition-all duration-200 ${
          exitAnim === 'left'
            ? '-translate-x-10 -rotate-2 opacity-0'
            : exitAnim === 'right'
            ? 'translate-x-10 rotate-2 opacity-0'
            : 'translate-x-0 opacity-100'
        }`}
      >
        {/* Photo Panel */}
        <div
          className="lg:col-span-6 relative aspect-[4/4.6] lg:aspect-auto lg:h-[520px] cursor-pointer group bg-[#12121F]"
          onClick={() => onInspectProfile(profile.id)}
        >
          <img
            src={profile.photos[0]}
            alt={profile.name}
            className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition duration-500"
          />

          {/* Top Pills */}
          <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur shadow-lg">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="font-display font-extrabold text-sm text-[#0B0B14]">
                {score.percent}% Match
              </span>
            </div>

            {profile.superLikedMe && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-brand-accent text-white text-xs font-bold shadow-lg">
                <Sparkles className="w-3.5 h-3.5" />
                Sent an Intro
              </span>
            )}
          </div>

          {/* Overlay Identity */}
          <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
                {profile.name}, {profile.age}
              </h2>
              {profile.verified && <BadgeCheck className="w-5 h-5 text-sky-400" />}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85 mt-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {profile.location} · {profile.distanceKm} km
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5" />
                {profile.job}
              </span>
            </div>
          </div>
        </div>

        {/* Rich Editorial Details Panel */}
        <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-4 lg:max-h-[520px]">
          <div className="space-y-4 overflow-y-auto pr-1">
            {/* Intent + Status */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-brand-soft text-brand-primary text-xs font-bold">
                {profile.intent}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F5F8] text-xs font-semibold text-[#0B0B14]/70">
                <span
                  className={`w-2 h-2 rounded-full ${
                    profile.online ? 'bg-emerald-500' : 'bg-black/25'
                  }`}
                />
                {profile.lastActive}
              </span>
            </div>

            {profile.introFromThem && (
              <div className="rounded-2xl bg-pink-50/80 border border-pink-200/70 p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-brand-accent mb-1">
                  Intro from {profile.name}
                </div>
                <p className="text-sm text-[#0B0B14] italic leading-relaxed">
                  “{profile.introFromThem}”
                </p>
              </div>
            )}

            {/* Bio */}
            <p className="text-[15px] text-[#0B0B14]/85 leading-relaxed">{profile.bio}</p>

            {/* First Prompt */}
            {profile.prompts[0] && (
              <div className="rounded-2xl bg-[#F7F8FC] p-4 border border-black/5">
                <div className="text-xs font-bold text-brand-primary mb-1">
                  {profile.prompts[0].question}
                </div>
                <p className="text-sm font-medium text-[#0B0B14] leading-relaxed">
                  {profile.prompts[0].answer}
                </p>
              </div>
            )}

            {/* Why You Match */}
            {topAligned.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0B0B14]/45">
                    Why you two click ({score.agreeCount} shared)
                  </span>
                  <button
                    onClick={() => onInspectProfile(profile.id)}
                    className="text-xs font-bold text-brand-primary hover:underline inline-flex items-center gap-1"
                  >
                    <Info className="w-3.5 h-3.5" />
                    Full breakdown
                  </button>
                </div>
                <div className="space-y-2">
                  {topAligned.map((item) => (
                    <div
                      key={item.question.id}
                      className="text-xs bg-emerald-50/75 border border-emerald-200/60 rounded-xl px-3.5 py-2.5 text-emerald-950"
                    >
                      <span className="font-bold">{item.question.category}:</span>{' '}
                      {item.theirOptionLabel}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Interests */}
            <div className="flex flex-wrap gap-1.5">
              {profile.interests.slice(0, 6).map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-white border border-black/12 text-[#0B0B14]/75"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Action Controls */}
          <div className="pt-4 border-t border-black/8">
            {introOpen ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!introText.trim()) return;
                  onSendIntro(profile.id, introText.trim());
                  setIntroText('');
                  setIntroOpen(false);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  autoFocus
                  value={introText}
                  onChange={(e) => setIntroText(e.target.value)}
                  placeholder={
                    profile.interests[0]
                      ? `Send an intro about ${profile.interests[0].toLowerCase()}...`
                      : `Write a thoughtful intro to ${profile.name}...`
                  }
                  className="flex-1 px-4 py-3 rounded-full border border-black/15 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] text-sm"
                />
                <button
                  type="submit"
                  className="w-11 h-11 rounded-full bg-brand-primary text-white flex items-center justify-center shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIntroOpen(false)}
                  className="w-10 h-10 rounded-full hover:bg-black/5 flex items-center justify-center text-[#0B0B14]/60 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => triggerAction('pass')}
                  className="h-14 flex-1 rounded-full border-2 border-black/15 hover:border-[#0B0B14] text-[#0B0B14] font-bold text-sm flex items-center justify-center gap-2 transition"
                >
                  <X className="w-5 h-5" />
                  Pass
                </button>
                <button
                  onClick={() => setIntroOpen(true)}
                  className="h-14 px-5 rounded-full border-2 border-brand-primary text-brand-primary font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-brand-soft transition"
                  title="Send an Intro"
                >
                  <Send className="w-4 h-4" />
                  Intro
                </button>
                <button
                  onClick={() => triggerAction('like')}
                  className="h-14 flex-1 rounded-full bg-brand-accent text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg hover:opacity-95 transition"
                >
                  <Heart className="w-5 h-5 fill-current" />
                  Like
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
