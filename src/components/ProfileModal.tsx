import React, { useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Check,
  GraduationCap,
  Heart,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { DatingProfile, MatchScore } from '../types';

interface ProfileModalProps {
  profile: DatingProfile | null;
  score: MatchScore | null;
  isLiked: boolean;
  isMatched: boolean;
  onClose: () => void;
  onLike: (id: string) => void;
  onPass: (id: string) => void;
  onSendIntro: (id: string, text: string) => void;
  onMessage: (id: string) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  score,
  isLiked,
  isMatched,
  onClose,
  onLike,
  onPass,
  onSendIntro,
  onMessage,
}) => {
  const [introText, setIntroText] = useState('');
  const [showIntro, setShowIntro] = useState(false);

  if (!profile || !score) return null;

  const handleIntroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!introText.trim()) return;
    onSendIntro(profile.id, introText.trim());
    setIntroText('');
    setShowIntro(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0B0B14]/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white rounded-[2rem] shadow-2xl overflow-hidden max-h-[92vh] grid md:grid-cols-12 animate-popIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Portrait Column */}
        <div className="md:col-span-5 relative bg-[#141422] min-h-[300px] md:min-h-full">
          <img
            src={profile.photos[0]}
            alt={profile.name}
            className="w-full h-full object-cover object-top"
          />
          <button
            onClick={onClose}
            className="md:hidden absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center shadow"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-display font-extrabold text-sm text-[#0B0B14]">
              {score.percent}% Match
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-3xl font-extrabold">
                {profile.name}, {profile.age}
              </h2>
              {profile.verified && <BadgeCheck className="w-5 h-5 text-sky-400" />}
            </div>
            <p className="text-xs text-white/80 mt-0.5 flex items-center gap-1.5">
              <span>{profile.pronouns}</span>
              <span>•</span>
              <span className={profile.online ? 'text-emerald-300 font-semibold' : ''}>
                {profile.lastActive}
              </span>
            </p>
          </div>
        </div>

        {/* Right Details Column */}
        <div className="md:col-span-7 flex flex-col max-h-[60vh] md:max-h-[92vh]">
          <div className="hidden md:flex justify-end px-5 pt-4">
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full hover:bg-black/5 flex items-center justify-center text-[#0B0B14]/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-6 pb-6 pt-4 md:pt-0 overflow-y-auto space-y-6 flex-1">
            {/* Compatibility Summary */}
            <div className="rounded-2xl bg-brand-soft p-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                  Compatibility
                </div>
                <div className="font-display text-2xl font-extrabold text-[#0B0B14]">
                  {score.percent}% Match
                </div>
                <div className="text-xs text-[#0B0B14]/65 mt-0.5">
                  {score.agreeCount} agreed · {score.clashCount} differences · {score.sharedCount} answered together
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-full bg-white text-xs font-bold text-[#0B0B14] shadow-sm">
                  {profile.intent}
                </span>
              </div>
            </div>

            {profile.introFromThem && (
              <div className="rounded-2xl border-2 border-brand-primary/20 bg-white p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-brand-accent mb-1 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  {profile.name} sent you an intro
                </div>
                <p className="text-sm text-[#0B0B14] italic leading-relaxed">
                  “{profile.introFromThem}”
                </p>
              </div>
            )}

            {/* Quick Facts */}
            <div className="flex flex-wrap gap-2 text-xs font-semibold text-[#0B0B14]/75">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F5F8]">
                <MapPin className="w-3.5 h-3.5" />
                {profile.location} ({profile.distanceKm} km)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F5F8]">
                <Briefcase className="w-3.5 h-3.5" />
                {profile.job} at {profile.company}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F5F8]">
                <GraduationCap className="w-3.5 h-3.5" />
                {profile.education}
              </span>
            </div>

            {/* Bio */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B0B14]/45 mb-2">
                About {profile.name}
              </h3>
              <p className="text-[15px] text-[#0B0B14]/85 leading-relaxed">{profile.bio}</p>
            </div>

            {/* Prompts */}
            <div className="space-y-3">
              {profile.prompts.map((prompt) => (
                <div key={prompt.question} className="rounded-2xl bg-[#F7F8FC] p-4 border border-black/5">
                  <div className="text-xs font-bold text-brand-primary mb-1">
                    {prompt.question}
                  </div>
                  <p className="text-sm font-medium text-[#0B0B14] leading-relaxed">
                    {prompt.answer}
                  </p>
                </div>
              ))}
            </div>

            {/* Interests */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B0B14]/45 mb-2.5">
                Interests
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-black/12 text-[#0B0B14]/80"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Compatibility Breakdown */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B0B14]/45 mb-3">
                Question Breakdown ({score.sharedCount} shared)
              </h3>
              <div className="space-y-2.5">
                {score.breakdown.slice(0, 6).map((item) => (
                  <div
                    key={item.question.id}
                    className="rounded-2xl border border-black/8 p-3.5 text-sm"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="font-semibold text-[#0B0B14] leading-snug">
                        {item.question.prompt}
                      </span>
                      <span
                        className={`shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          item.status === 'aligned'
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.status === 'clash'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.status === 'aligned'
                          ? 'Aligned'
                          : item.status === 'clash'
                          ? 'Different'
                          : 'Mixed'}
                      </span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2 text-xs">
                      <div className="bg-[#F7F8FC] rounded-xl px-3 py-2">
                        <span className="font-bold text-[#0B0B14]/50 block mb-0.5">
                          {profile.name}
                        </span>
                        <span className="text-[#0B0B14]">{item.theirOptionLabel}</span>
                        {item.theirNote && (
                          <p className="italic text-[#0B0B14]/60 mt-1">“{item.theirNote}”</p>
                        )}
                      </div>
                      <div className="bg-brand-soft/60 rounded-xl px-3 py-2">
                        <span className="font-bold text-brand-primary block mb-0.5">You</span>
                        <span className="text-[#0B0B14]">{item.myOptionLabel}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-4 border-t border-black/8 bg-white">
            {showIntro ? (
              <form onSubmit={handleIntroSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  autoFocus
                  value={introText}
                  onChange={(e) => setIntroText(e.target.value)}
                  placeholder={`Write a thoughtful intro to ${profile.name}...`}
                  className="flex-1 px-4 py-2.5 rounded-full border border-black/15 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] text-sm"
                />
                <button
                  type="submit"
                  className="w-10 h-10 rounded-full bg-brand-primary text-white flex items-center justify-center shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            ) : isMatched ? (
              <button
                onClick={() => {
                  onMessage(profile.id);
                  onClose();
                }}
                className="w-full h-12 rounded-full bg-brand-primary text-white font-bold text-sm flex items-center justify-center gap-2 shadow-pop"
              >
                <MessageCircle className="w-4 h-4" />
                Message {profile.name}
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    onPass(profile.id);
                    onClose();
                  }}
                  className="w-12 h-12 rounded-full border-2 border-black/15 flex items-center justify-center text-[#0B0B14]/70 hover:border-[#0B0B14] transition shrink-0"
                  aria-label="Pass"
                >
                  <X className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setShowIntro(true)}
                  className="flex-1 h-12 rounded-full border-2 border-brand-primary text-brand-primary font-bold text-sm flex items-center justify-center gap-2 hover:bg-brand-soft transition"
                >
                  <Send className="w-4 h-4" />
                  Send Intro
                </button>
                <button
                  onClick={() => {
                    onLike(profile.id);
                    onClose();
                  }}
                  className="flex-1 h-12 rounded-full bg-brand-accent text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:opacity-95 transition"
                >
                  {isLiked ? <Check className="w-4 h-4" /> : <Heart className="w-4 h-4 fill-current" />}
                  {isLiked ? 'Liked' : 'Like'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
