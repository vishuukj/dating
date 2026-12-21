import React, { useMemo, useState } from 'react';
import { BadgeCheck, Heart, MapPin, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { DatingProfile, MatchScore, RelationshipIntent } from '../types';

interface MatchesGridViewProps {
  profiles: { profile: DatingProfile; score: MatchScore }[];
  likedIds: Set<string>;
  matchedIds: Set<string>;
  onLike: (id: string) => void;
  onInspectProfile: (id: string) => void;
}

const INTENT_FILTERS: ('All' | RelationshipIntent)[] = [
  'All',
  'Long-term relationship',
  'Short-term dating',
  'Figuring it out',
];

export const MatchesGridView: React.FC<MatchesGridViewProps> = ({
  profiles,
  likedIds,
  matchedIds,
  onLike,
  onInspectProfile,
}) => {
  const [query, setQuery] = useState('');
  const [intent, setIntent] = useState<'All' | RelationshipIntent>('All');
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [minMatch, setMinMatch] = useState(0);
  const [sortBy, setSortBy] = useState<'match' | 'distance' | 'active'>('match');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return profiles
      .filter(({ profile, score }) => {
        if (intent !== 'All' && profile.intent !== intent) return false;
        if (onlineOnly && !profile.online) return false;
        if (score.percent < minMatch) return false;
        if (q) {
          const hay = `${profile.name} ${profile.job} ${profile.location} ${profile.interests.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'match') return b.score.percent - a.score.percent;
        if (sortBy === 'distance') return a.profile.distanceKm - b.profile.distanceKm;
        return Number(b.profile.online) - Number(a.profile.online);
      });
  }, [profiles, query, intent, onlineOnly, minMatch, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header + Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B0B14]">
            Browse Matches
          </h1>
          <p className="text-sm text-[#0B0B14]/55 mt-0.5">
            Sorted live by your compatibility quiz score
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#0B0B14]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, city, or interest..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-black/12 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-black/8 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B0B14]/50 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters:
          </span>
          {INTENT_FILTERS.map((item) => (
            <button
              key={item}
              onClick={() => setIntent(item)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                intent === item
                  ? 'bg-brand-primary text-white'
                  : 'bg-[#F4F5F8] text-[#0B0B14]/70 hover:bg-black/10'
              }`}
            >
              {item === 'Long-term relationship' ? 'Long-term' : item}
            </button>
          ))}
          <button
            onClick={() => setOnlineOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition ${
              onlineOnly
                ? 'bg-emerald-600 text-white'
                : 'bg-[#F4F5F8] text-[#0B0B14]/70 hover:bg-black/10'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${onlineOnly ? 'bg-white' : 'bg-emerald-500'}`} />
            Online now
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#0B0B14]/70">
          <label className="inline-flex items-center gap-2">
            <span>Min {minMatch}%</span>
            <input
              type="range"
              min={0}
              max={90}
              step={5}
              value={minMatch}
              onChange={(e) => setMinMatch(Number(e.target.value))}
              className="w-20 accent-[var(--brand-primary)]"
            />
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'match' | 'distance' | 'active')}
            className="px-3 py-1.5 rounded-full border border-black/15 bg-white text-xs font-bold focus:outline-none"
          >
            <option value="match">Sort: Highest Match %</option>
            <option value="distance">Sort: Nearest</option>
            <option value="active">Sort: Online First</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-black/5 p-12 text-center">
          <Sparkles className="w-8 h-8 text-brand-primary mx-auto mb-3" />
          <p className="font-display font-bold text-lg">No matches match those filters</p>
          <button
            onClick={() => {
              setQuery('');
              setIntent('All');
              setOnlineOnly(false);
              setMinMatch(0);
            }}
            className="mt-3 text-sm font-bold text-brand-primary hover:underline"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(({ profile, score }) => {
            const isLiked = likedIds.has(profile.id);
            const isMatched = matchedIds.has(profile.id);
            return (
              <div
                key={profile.id}
                className="group bg-white rounded-3xl border border-black/5 shadow-sm hover:shadow-card overflow-hidden transition flex flex-col"
              >
                <div
                  className="aspect-[4/4.3] relative overflow-hidden cursor-pointer bg-[#141422]"
                  onClick={() => onInspectProfile(profile.id)}
                >
                  <img
                    src={profile.photos[0]}
                    alt={profile.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-white/95 shadow font-display font-extrabold text-xs text-[#0B0B14] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    {score.percent}% Match
                  </div>
                  {isMatched && (
                    <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-brand-accent text-white text-[11px] font-bold shadow">
                      Matched!
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/30 to-transparent text-white">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-xl font-extrabold">
                        {profile.name}, {profile.age}
                      </span>
                      {profile.verified && <BadgeCheck className="w-4 h-4 text-sky-400" />}
                    </div>
                    <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      {profile.location} · {profile.distanceKm} km
                    </p>
                  </div>
                </div>

                <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                  <div>
                    <p className="text-xs font-bold text-brand-primary mb-1">{profile.job}</p>
                    <p className="text-sm text-[#0B0B14]/70 line-clamp-2 leading-relaxed">
                      {profile.bio}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/5">
                    <button
                      onClick={() => onInspectProfile(profile.id)}
                      className="text-xs font-bold text-[#0B0B14]/70 hover:text-brand-primary transition"
                    >
                      View {score.sharedCount} answers →
                    </button>
                    <button
                      onClick={() => onLike(profile.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                        isMatched
                          ? 'bg-emerald-50 text-emerald-700'
                          : isLiked
                          ? 'bg-pink-50 text-brand-accent'
                          : 'bg-brand-accent text-white hover:opacity-90'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked || isMatched ? 'fill-current' : ''}`} />
                      {isMatched ? 'Matched' : isLiked ? 'Liked' : 'Like'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
