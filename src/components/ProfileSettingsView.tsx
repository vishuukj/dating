import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  Database,
  Loader2,
  LogOut,
  Palette,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { BrandConfig } from '../config/brand';
import { RelationshipIntent, UserOwnProfile } from '../types';
import { BrandLogo } from './BrandMark';

interface ProfileSettingsViewProps {
  brand: BrandConfig;
  profile: UserOwnProfile;
  photos: string[];
  isLiveBackend: boolean;
  userEmail?: string;
  answeredCount: number;
  totalQuestions: number;
  onUpdateProfile: (next: UserOwnProfile) => void;
  onUploadPhoto?: (file: File) => Promise<void>;
  onSignOut?: () => void;
  onOpenBrandStudio: () => void;
  onBackToLanding: () => void;
}

const INTENTS: RelationshipIntent[] = [
  'Long-term relationship',
  'Short-term dating',
  'New friends',
  'Figuring it out',
];

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  brand,
  profile,
  photos,
  isLiveBackend,
  userEmail,
  answeredCount,
  totalQuestions,
  onUpdateProfile,
  onUploadPhoto,
  onSignOut,
  onOpenBrandStudio,
  onBackToLanding,
}) => {
  const [newInterest, setNewInterest] = useState('');
  const [savedToast, setSavedToast] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const patch = (partial: Partial<UserOwnProfile>) => {
    onUpdateProfile({ ...profile, ...partial });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1200);
  };

  const addInterest = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newInterest.trim();
    if (!cleaned || profile.interests.includes(cleaned)) return;
    patch({ interests: [...profile.interests, cleaned] });
    setNewInterest('');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadPhoto) return;
    setUploadError(null);
    setUploading(true);
    try {
      await onUploadPhoto(file);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Brand Customizer Callout */}
      <div className="rounded-[2rem] bg-brand-soft border border-black/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-primary">
            <Palette className="w-3.5 h-3.5" />
            App Identity
          </div>
          <BrandLogo brand={brand} size="md" />
          <p className="text-xs text-[#0B0B14]/65">
            Want a different name, logo icon, or color palette? Change it live anytime.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            onClick={onOpenBrandStudio}
            className="px-5 py-2.5 rounded-full bg-brand-primary text-white text-xs font-bold shadow-pop transition"
          >
            Rename & Rebrand
          </button>
          <button
            onClick={onBackToLanding}
            className="px-4 py-2.5 rounded-full bg-white border border-black/15 text-xs font-bold text-[#0B0B14] hover:border-black/35 transition"
          >
            View Landing Page
          </button>
        </div>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white rounded-[2rem] border border-black/8 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              {photos[0] ? (
                <img
                  src={photos[0]}
                  alt={profile.name}
                  className="w-16 h-16 rounded-full object-cover object-top shadow-pop border-2 border-white"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-brand-primary text-white flex items-center justify-center font-display text-2xl font-extrabold shadow-pop">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
              )}
              {isLiveBackend && onUploadPhoto && (
                <>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#0B0B14] text-white flex items-center justify-center shadow border-2 border-white hover:opacity-90 transition"
                    title="Upload profile photo"
                  >
                    {uploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Camera className="w-3.5 h-3.5" />
                    )}
                  </button>
                </>
              )}
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#0B0B14]">
                {profile.name}, {profile.age}
              </h1>
              <p className="text-xs text-[#0B0B14]/60">
                {profile.job || 'Member'} · {profile.location || 'Add your city'} · {answeredCount}/{totalQuestions} quiz questions answered
              </p>
              {userEmail && (
                <p className="text-[11px] text-[#0B0B14]/45 mt-0.5">{userEmail}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                isLiveBackend
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              <Database className="w-3 h-3" />
              {isLiveBackend ? 'Live Supabase' : 'Demo Mode'}
            </span>
            {savedToast && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                <Check className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
            {onSignOut && (
              <button
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-black/12 text-xs font-bold text-[#0B0B14]/75 hover:border-rose-300 hover:text-rose-600 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
          </div>
        </div>

        {uploadError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700">
            {uploadError}
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/50 mb-1.5">
              Name
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => patch({ name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-black/12 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/50 mb-1.5">
              Age
            </label>
            <input
              type="number"
              min={18}
              max={80}
              value={profile.age}
              onChange={(e) => patch({ age: Math.max(18, Number(e.target.value) || 18) })}
              className="w-full px-4 py-2.5 rounded-xl border border-black/12 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/50 mb-1.5">
              City
            </label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => patch({ location: e.target.value })}
              placeholder="e.g. Mumbai, IN"
              className="w-full px-4 py-2.5 rounded-xl border border-black/12 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/50 mb-1.5">
              Role / Job
            </label>
            <input
              type="text"
              value={profile.job}
              onChange={(e) => patch({ job: e.target.value })}
              placeholder="e.g. Designer"
              className="w-full px-4 py-2.5 rounded-xl border border-black/12 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/50 mb-1.5">
            About You
          </label>
          <textarea
            rows={3}
            value={profile.bio}
            onChange={(e) => patch({ bio: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-black/12 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/50 mb-2">
            Looking For
          </label>
          <div className="flex flex-wrap gap-2">
            {INTENTS.map((item) => (
              <button
                key={item}
                onClick={() => patch({ intent: item })}
                className={`px-4 py-2 rounded-full text-xs font-bold border-2 transition ${
                  profile.intent === item
                    ? 'border-brand-primary bg-brand-soft text-brand-primary'
                    : 'border-black/10 text-[#0B0B14]/70 hover:border-black/25'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/50 mb-2">
            Interests
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {profile.interests.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F5F8] text-xs font-semibold text-[#0B0B14]"
              >
                {tag}
                <button
                  onClick={() =>
                    patch({ interests: profile.interests.filter((i) => i !== tag) })
                  }
                  className="text-[#0B0B14]/45 hover:text-[#0B0B14]"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <form onSubmit={addInterest} className="flex gap-2 max-w-xs">
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              placeholder="Add an interest..."
              className="flex-1 px-3.5 py-2 rounded-full border border-black/12 text-xs focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-full bg-[#0B0B14] text-white text-xs font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </form>
        </div>

        <div className="rounded-2xl bg-[#F7F8FC] p-4 flex items-center gap-3 text-xs text-[#0B0B14]/65">
          <Sparkles className="w-4 h-4 text-brand-primary shrink-0" />
          {isLiveBackend
            ? 'Connected to Supabase — your profile edits, uploaded photos, quiz answers, likes, matches, and messages persist in real time.'
            : 'Running in Demo Mode — sign up with a real account to sync your profile, photos, matches, and live chat with Supabase.'}
        </div>
      </div>
    </div>
  );
};
