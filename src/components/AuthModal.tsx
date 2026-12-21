import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { BrandConfig } from '../config/brand';
import { RelationshipIntent, UserOwnProfile } from '../types';
import { BrandLogo } from './BrandMark';

interface AuthModalProps {
  open: boolean;
  mode: 'signup' | 'signin';
  brand: BrandConfig;
  userProfile: UserOwnProfile;
  onClose: () => void;
  onComplete: (patch?: Partial<UserOwnProfile>) => void;
}

const INTENTS: RelationshipIntent[] = [
  'Long-term relationship',
  'Short-term dating',
  'New friends',
  'Figuring it out',
];

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  mode,
  brand,
  userProfile,
  onClose,
  onComplete,
}) => {
  const [name, setName] = useState(userProfile.name);
  const [age, setAge] = useState(String(userProfile.age));
  const [intent, setIntent] = useState<RelationshipIntent>(userProfile.intent);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup') {
      const parsedAge = Math.min(80, Math.max(18, parseInt(age, 10) || userProfile.age));
      onComplete({ name: name.trim() || userProfile.name, age: parsedAge, intent });
    } else {
      onComplete();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0B14]/55 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl p-7 shadow-2xl animate-popIn relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 text-[#0B0B14]/65"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <BrandLogo brand={brand} size="md" />
        <h2 className="font-display text-2xl font-extrabold text-[#0B0B14] mt-5">
          {mode === 'signup' ? `Join ${brand.name}` : `Welcome back to ${brand.name}`}
        </h2>
        <p className="text-sm text-[#0B0B14]/60 mt-1">
          {mode === 'signup'
            ? 'Set up your quick profile to unlock real compatibility matching.'
            : 'Jump straight into your demo matches, likes, and live chat.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/60 mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/15 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] text-sm font-semibold"
                    placeholder="Alex"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/60 mb-1.5">
                    Age
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={80}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl border border-black/15 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] text-sm font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/60 mb-2">
                  What are you looking for?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {INTENTS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setIntent(item)}
                      className={`px-3 py-2.5 rounded-xl border-2 text-xs font-bold transition text-left ${
                        intent === item
                          ? 'border-brand-primary bg-brand-soft text-brand-primary'
                          : 'border-black/10 text-[#0B0B14]/70 hover:border-black/25'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-brand-primary text-white text-sm font-bold shadow-pop transition mt-2"
          >
            {mode === 'signup' ? 'Enter & Explore Matches' : 'Continue to Demo Inbox'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
