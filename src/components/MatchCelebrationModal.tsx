import React, { useState } from 'react';
import { Heart, Send, Sparkles, X } from 'lucide-react';
import { BrandConfig } from '../config/brand';
import { DatingProfile, MatchScore, UserOwnProfile } from '../types';

interface MatchCelebrationModalProps {
  profile: DatingProfile | null;
  score: MatchScore | null;
  userProfile: UserOwnProfile;
  brand: BrandConfig;
  onClose: () => void;
  onStartChat: (profileId: string, firstMessage?: string) => void;
}

export const MatchCelebrationModal: React.FC<MatchCelebrationModalProps> = ({
  profile,
  score,
  userProfile,
  brand,
  onClose,
  onStartChat,
}) => {
  const [text, setText] = useState('');

  if (!profile || !score) return null;

  const starter = `Hey ${profile.name}! We hit ${score.percent}% on ${brand.name} — had to say hi.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0B14]/75 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[2rem] p-7 text-white text-center relative overflow-hidden animate-popIn shadow-2xl"
        style={{
          background:
            'radial-gradient(circle at top, color-mix(in srgb, var(--brand-accent) 45%, #16162A) 0%, #0E0E1C 72%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider mb-4">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          It’s a Mutual Match!
        </div>

        {/* Paired Avatars */}
        <div className="flex items-center justify-center -space-x-4 my-5">
          <div className="w-24 h-24 rounded-full bg-white text-brand-primary flex items-center justify-center font-display text-3xl font-extrabold border-4 border-white shadow-xl">
            {userProfile.name.charAt(0).toUpperCase()}
          </div>
          <div
            className="relative z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 border-[#0E0E1C]"
            style={{ backgroundColor: 'var(--brand-accent)' }}
          >
            <Heart className="w-5 h-5 fill-white text-white" />
          </div>
          <img
            src={profile.photos[0]}
            alt={profile.name}
            className="w-24 h-24 rounded-full object-cover object-top border-4 border-white shadow-xl"
          />
        </div>

        <h2 className="font-display text-3xl font-extrabold tracking-tight">
          You & {profile.name}
        </h2>
        <p className="text-sm text-white/75 mt-1.5">
          <strong className="text-emerald-300">{score.percent}% compatible</strong> across {score.sharedCount} shared questions.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onStartChat(profile.id, text.trim() || starter);
            setText('');
            onClose();
          }}
          className="mt-6 space-y-2.5"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Say something to ${profile.name}...`}
            className="w-full px-4 py-3 rounded-full bg-white/12 border border-white/20 text-white placeholder:text-white/50 text-sm focus:outline-none focus:ring-2 focus:ring-white/40"
          />
          <button
            type="submit"
            className="w-full h-12 rounded-full bg-white text-[#0B0B14] font-bold text-sm flex items-center justify-center gap-2 hover:bg-white/95 transition"
          >
            <Send className="w-4 h-4" />
            Send & Open Chat
          </button>
        </form>

        <button
          onClick={onClose}
          className="mt-3 text-xs font-semibold text-white/60 hover:text-white transition"
        >
          Keep discovering
        </button>
      </div>
    </div>
  );
};
