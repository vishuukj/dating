import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, X } from 'lucide-react';
import { BrandConfig } from '../config/brand';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { RelationshipIntent, UserOwnProfile } from '../types';
import { BrandLogo } from './BrandMark';

interface AuthModalProps {
  open: boolean;
  mode: 'signup' | 'signin';
  brand: BrandConfig;
  userProfile: UserOwnProfile;
  onClose: () => void;
  onSwitchMode: (mode: 'signup' | 'signin') => void;
  onDemoEnter: (patch?: Partial<UserOwnProfile>) => void;
  onAuthSuccess: () => void;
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
  onSwitchMode,
  onDemoEnter,
  onAuthSuccess,
}) => {
  const [name, setName] = useState(userProfile.name === 'Alex' ? '' : userProfile.name);
  const [age, setAge] = useState(String(userProfile.age));
  const [intent, setIntent] = useState<RelationshipIntent>(userProfile.intent);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!isSupabaseConfigured || !supabase) {
      const parsedAge = Math.min(80, Math.max(18, parseInt(age, 10) || userProfile.age));
      onDemoEnter(
        mode === 'signup'
          ? { name: name.trim() || 'Alex', age: parsedAge, intent }
          : undefined
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const parsedAge = Math.min(80, Math.max(18, parseInt(age, 10) || 25));
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              name: name.trim() || email.split('@')[0],
              age: parsedAge,
              intent,
            },
          },
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          onAuthSuccess();
        } else {
          setNotice(
            'Account created! Check your email inbox to confirm your address, then sign in.'
          );
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        onAuthSuccess();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0B14]/55 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl p-7 shadow-2xl animate-popIn relative max-h-[92vh] overflow-y-auto"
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
            ? 'Create your real account to match, message, and save your quiz answers.'
            : 'Sign in to access your real matches, likes, and live chat.'}
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 text-xs font-semibold text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'signup' && (
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/60 mb-1.5">
                  First Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] text-sm font-semibold"
                  placeholder="Your name"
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
                  className="w-full px-3 py-2.5 rounded-xl border border-black/15 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] text-sm font-semibold"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/60 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-black/15 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] text-sm font-medium"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/60 mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              className="w-full px-4 py-2.5 rounded-xl border border-black/15 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] text-sm font-medium"
              placeholder="Minimum 6 characters"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
            />
          </div>

          {mode === 'signup' && (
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
                    className={`px-3 py-2 rounded-xl border-2 text-xs font-bold transition text-left ${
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
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-brand-primary text-white text-sm font-bold shadow-pop transition mt-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {mode === 'signup' ? 'Creating account...' : 'Signing in...'}
              </>
            ) : (
              <>
                {mode === 'signup' ? 'Create Account' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-black/8 flex flex-col items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setNotice(null);
              onSwitchMode(mode === 'signup' ? 'signin' : 'signup');
            }}
            className="font-semibold text-[#0B0B14]/70 hover:text-brand-primary transition"
          >
            {mode === 'signup'
              ? 'Already have an account? Sign in'
              : `New to ${brand.name}? Create an account`}
          </button>
          <button
            type="button"
            onClick={() => onDemoEnter()}
            className="font-bold text-brand-primary hover:underline"
          >
            Or explore interactive demo preview →
          </button>
        </div>
      </div>
    </div>
  );
};
