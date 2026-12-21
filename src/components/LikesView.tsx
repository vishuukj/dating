import React, { useState } from 'react';
import { Heart, MessageCircle, Sparkles } from 'lucide-react';
import { DatingProfile, MatchScore } from '../types';

interface LikesViewProps {
  profiles: { profile: DatingProfile; score: MatchScore }[];
  likedIds: Set<string>;
  matchedIds: Set<string>;
  sentIntros: Record<string, string>;
  onLike: (id: string) => void;
  onMessage: (id: string) => void;
  onInspectProfile: (id: string) => void;
}

export const LikesView: React.FC<LikesViewProps> = ({
  profiles,
  likedIds,
  matchedIds,
  sentIntros,
  onLike,
  onMessage,
  onInspectProfile,
}) => {
  const [tab, setTab] = useState<'likes-you' | 'matches' | 'you-liked'>('likes-you');

  const likesYou = profiles.filter((p) => p.profile.likedMe && !matchedIds.has(p.profile.id));
  const matches = profiles.filter((p) => matchedIds.has(p.profile.id));
  const youLiked = profiles.filter((p) => likedIds.has(p.profile.id) && !matchedIds.has(p.profile.id));

  const currentList =
    tab === 'likes-you' ? likesYou : tab === 'matches' ? matches : youLiked;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B0B14]">
          Likes & Matches
        </h1>
        <p className="text-sm text-[#0B0B14]/55 mt-0.5">
          Like someone back to start a conversation immediately
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-black/8 pb-3">
        {[
          { id: 'likes-you', label: 'Likes You', count: likesYou.length },
          { id: 'matches', label: 'Mutual Matches', count: matches.length },
          { id: 'you-liked', label: 'You Liked', count: youLiked.length },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition ${
                active
                  ? 'bg-brand-primary text-white shadow-sm'
                  : 'bg-white border border-black/10 text-[#0B0B14]/70 hover:border-black/25'
              }`}
            >
              {item.label}
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                  active ? 'bg-white/20 text-white' : 'bg-[#F2F3F7] text-[#0B0B14]/70'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      {currentList.length === 0 ? (
        <div className="bg-white rounded-3xl border border-black/5 p-12 text-center">
          <Heart className="w-8 h-8 text-brand-accent mx-auto mb-3" />
          <h3 className="font-display font-bold text-lg text-[#0B0B14]">
            Nothing here yet
          </h3>
          <p className="text-sm text-[#0B0B14]/55 mt-1">
            {tab === 'likes-you'
              ? 'You’ve already matched with everyone who liked you!'
              : tab === 'matches'
              ? 'Like someone in DoubleTake or Likes You to spark your first match.'
              : 'Head to DoubleTake to send a few likes or intros.'}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {currentList.map(({ profile, score }) => {
            const isMatched = matchedIds.has(profile.id);
            const myIntro = sentIntros[profile.id];
            return (
              <div
                key={profile.id}
                className="bg-white rounded-3xl overflow-hidden border border-black/6 shadow-sm hover:shadow-card transition flex flex-col"
              >
                <div
                  className="aspect-[4/4.2] relative cursor-pointer bg-[#141422]"
                  onClick={() => onInspectProfile(profile.id)}
                >
                  <img
                    src={profile.photos[0]}
                    alt={profile.name}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-white/95 font-display font-extrabold text-xs text-[#0B0B14] shadow">
                    {score.percent}% Match
                  </div>
                  {tab === 'likes-you' && profile.introFromThem && (
                    <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-brand-accent text-white text-[11px] font-bold shadow inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Intro
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white">
                    <div className="font-display text-xl font-extrabold">
                      {profile.name}, {profile.age}
                    </div>
                    <div className="text-xs text-white/80">{profile.location}</div>
                  </div>
                </div>

                <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                  {(tab === 'likes-you' && profile.introFromThem) ? (
                    <p className="text-xs italic text-[#0B0B14]/80 bg-pink-50 border border-pink-100 rounded-xl p-3 leading-relaxed">
                      “{profile.introFromThem}”
                    </p>
                  ) : myIntro ? (
                    <p className="text-xs italic text-[#0B0B14]/80 bg-brand-soft/60 rounded-xl p-3 leading-relaxed">
                      Your intro: “{myIntro}”
                    </p>
                  ) : (
                    <p className="text-xs text-[#0B0B14]/65 line-clamp-2">{profile.bio}</p>
                  )}

                  {isMatched ? (
                    <button
                      onClick={() => onMessage(profile.id)}
                      className="w-full h-11 rounded-full bg-brand-primary text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Message {profile.name}
                    </button>
                  ) : tab === 'likes-you' ? (
                    <button
                      onClick={() => onLike(profile.id)}
                      className="w-full h-11 rounded-full bg-brand-accent text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 transition"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                      Like Back & Match
                    </button>
                  ) : (
                    <button
                      onClick={() => onInspectProfile(profile.id)}
                      className="w-full h-10 rounded-full border border-black/15 text-xs font-bold text-[#0B0B14]/75 hover:border-black/35 transition"
                    >
                      View Profile
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
