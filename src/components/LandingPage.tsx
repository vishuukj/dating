import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  MessageCircle,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { BrandConfig } from '../config/brand';
import { DatingProfile, MatchQuestion, UserAnswer } from '../types';
import { calculateMatchScore } from '../utils/match';
import { BrandLogo } from './BrandMark';

interface LandingPageProps {
  brand: BrandConfig;
  profiles: DatingProfile[];
  questions: MatchQuestion[];
  userAnswers: Record<string, UserAnswer>;
  onAnswerQuestion: (questionId: string, optionId: string) => void;
  onJoin: () => void;
  onSignIn: () => void;
  onOpenBrandStudio: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  brand,
  profiles,
  questions,
  userAnswers,
  onAnswerQuestion,
  onJoin,
  onSignIn,
  onOpenBrandStudio,
}) => {
  const [previewIdx, setPreviewIdx] = useState(0);
  const teaserQuestions = questions.slice(0, 3);
  const activeQuestion = teaserQuestions[previewIdx] ?? teaserQuestions[0];

  const featured = profiles.slice(0, 3).map((profile) => ({
    profile,
    score: calculateMatchScore(userAnswers, profile, questions),
  }));

  const maya = featured[0];
  const amara = featured[2];
  const rohan = featured[1];

  return (
    <div className="min-h-screen bg-white text-[#0B0B14] overflow-x-hidden">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-black/5">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
          <BrandLogo brand={brand} size="md" />

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#0B0B14]/75">
            <a href="#how-it-works" className="hover:text-[#0B0B14] transition">
              How it works
            </a>
            <a href="#live-quiz" className="hover:text-[#0B0B14] transition">
              Match quiz
            </a>
            <a href="#stories" className="hover:text-[#0B0B14] transition">
              Stories
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={onOpenBrandStudio}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border border-black/15 hover:border-black/35 text-[#0B0B14] transition"
              title="Change app name or colors anytime"
            >
              <Palette className="w-3.5 h-3.5 text-brand-accent" />
              <span className="hidden sm:inline">Rename App</span>
            </button>
            <button
              onClick={onSignIn}
              className="hidden sm:inline-flex text-sm font-bold text-[#0B0B14] hover:text-brand-primary px-3 py-2 transition"
            >
              Sign in
            </button>
            <button
              onClick={onJoin}
              className="px-5 py-2.5 rounded-full bg-brand-primary text-white text-sm font-bold shadow-pop transition"
            >
              Join {brand.name}
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-x-0 top-0 h-[620px] -z-10 opacity-90"
          style={{
            background:
              'radial-gradient(circle at 82% 24%, color-mix(in srgb, var(--brand-primary) 13%, transparent) 0%, transparent 45%), radial-gradient(circle at 12% 72%, color-mix(in srgb, var(--brand-accent) 11%, transparent) 0%, transparent 42%), linear-gradient(180deg, #F6F7FF 0%, #FFFFFF 100%)',
          }}
        />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-16 lg:pt-12 lg:pb-20 grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-black/10 shadow-sm text-xs font-bold text-[#0B0B14]/80">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              You deserve to be seen for what matters
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-[68px] font-extrabold tracking-[-0.04em] leading-[0.98] text-[#0B0B14]">
              Dating deserves{' '}
              <span className="font-serif italic font-semibold text-brand-primary">
                better
              </span>{' '}
              chemistry.
            </h1>

            <p className="text-lg sm:text-xl text-[#0B0B14]/68 max-w-xl leading-relaxed">
              On <strong className="text-[#0B0B14]">{brand.name}</strong>, you’re more than a quick photo swipe. Answer thoughtful questions, discover your real compatibility percentage, and start conversations that actually go somewhere.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                onClick={onJoin}
                className="group inline-flex items-center gap-2 px-7 py-4 rounded-full bg-brand-primary text-white text-base font-bold shadow-pop transition"
              >
                Create free account
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
              <button
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white border-2 border-[#0B0B14] text-[#0B0B14] text-base font-bold hover:bg-[#0B0B14] hover:text-white transition"
              >
                Explore demo app
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-[#0B0B14]/60">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Real weighted match %
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-brand-primary" />
                Intent-first profiles
              </span>
              <button
                onClick={onOpenBrandStudio}
                className="inline-flex items-center gap-1.5 text-brand-primary hover:underline"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Rename & rebrand anytime
              </button>
            </div>
          </div>

          {/* Right Layered Editorial Portrait Collage */}
          <div className="lg:col-span-6 relative h-[480px] sm:h-[540px] flex items-center justify-center">
            {/* Back Left Card - Rohan */}
            {rohan && (
              <div className="hidden sm:block absolute left-0 top-12 w-52 rounded-3xl overflow-hidden shadow-card bg-white border border-black/5 -rotate-6 transition hover:rotate-0 hover:z-20 duration-300">
                <div className="aspect-[3/4] relative overflow-hidden">
                  <img
                    src={rohan.profile.photos[0]}
                    alt={rohan.profile.name}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/75 via-black/30 to-transparent text-white">
                    <div className="text-sm font-bold">
                      {rohan.profile.name}, {rohan.profile.age}
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-300">
                      {rohan.score.percent}% Match
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Back Right Card - Amara */}
            {amara && (
              <div className="hidden sm:block absolute right-0 bottom-8 w-52 rounded-3xl overflow-hidden shadow-card bg-white border border-black/5 rotate-6 transition hover:rotate-0 hover:z-20 duration-300">
                <div className="aspect-[3/4] relative overflow-hidden">
                  <img
                    src={amara.profile.photos[0]}
                    alt={amara.profile.name}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/75 via-black/30 to-transparent text-white">
                    <div className="text-sm font-bold">
                      {amara.profile.name}, {amara.profile.age}
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-300">
                      {amara.score.percent}% Match
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Main Foreground Card - Maya */}
            {maya && (
              <div className="relative z-10 w-[290px] sm:w-[320px] rounded-[2rem] overflow-hidden shadow-2xl bg-white border border-black/5">
                <div className="aspect-[3/4] relative">
                  <img
                    src={maya.profile.photos[0]}
                    alt={maya.profile.name}
                    className="w-full h-full object-cover object-top"
                  />
                  {/* Match Pill */}
                  <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur shadow-md">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="font-display font-extrabold text-sm text-[#0B0B14]">
                      {maya.score.percent}% Match
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 via-black/35 to-transparent text-white">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-2xl font-extrabold">
                        {maya.profile.name}, {maya.profile.age}
                      </span>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <p className="text-xs text-white/85 mt-0.5">
                      {maya.profile.job} • {maya.profile.location}
                    </p>
                  </div>
                </div>

                {/* Action strip */}
                <div className="p-4 flex items-center justify-between gap-3 bg-white">
                  <button
                    onClick={onJoin}
                    className="flex-1 h-11 rounded-full border-2 border-black/15 flex items-center justify-center gap-1.5 text-sm font-bold text-[#0B0B14]/70 hover:border-[#0B0B14] transition"
                  >
                    <X className="w-4 h-4" />
                    Pass
                  </button>
                  <button
                    onClick={onJoin}
                    className="flex-1 h-11 rounded-full bg-brand-accent text-white flex items-center justify-center gap-1.5 text-sm font-bold shadow-md hover:opacity-95 transition"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                    Like
                  </button>
                </div>
              </div>
            )}

            {/* Floating Shared Answer Chip */}
            <div className="hidden md:flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white shadow-xl border border-black/5 absolute top-6 right-8 z-20 animate-floatSlow">
              <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand-primary flex items-center justify-center">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#0B0B14]/50 uppercase tracking-wide">
                  Why you match
                </div>
                <div className="text-xs font-bold text-[#0B0B14]">
                  {maya?.score.agreeCount ?? 8} shared answers
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bold Color Band: Interactive Mini Quiz */}
      <section
        id="live-quiz"
        className="py-20 sm:py-24 text-white relative overflow-hidden"
        style={{ backgroundColor: 'var(--brand-primary)' }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Try the match engine live
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.05]">
              One question changes your score.
            </h2>
            <p className="text-white/80 text-base sm:text-lg leading-relaxed">
              Answer a quick question below and watch compatibility percentages recalculate in real time across our demo community.
            </p>

            {/* Live Match % Preview */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {featured.map(({ profile, score }) => (
                <div
                  key={profile.id}
                  className="rounded-2xl bg-white/12 backdrop-blur-sm border border-white/15 p-3 flex flex-col items-center text-center"
                >
                  <img
                    src={profile.photos[0]}
                    alt={profile.name}
                    className="w-12 h-12 rounded-full object-cover object-top border-2 border-white mb-2"
                  />
                  <div className="text-xs font-bold text-white/90">{profile.name}</div>
                  <div className="font-display text-xl font-extrabold text-emerald-300 leading-tight mt-0.5">
                    {score.percent}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white text-[#0B0B14] rounded-3xl p-6 sm:p-8 shadow-2xl">
              <div className="flex items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2">
                  {teaserQuestions.map((q, idx) => (
                    <button
                      key={q.id}
                      onClick={() => setPreviewIdx(idx)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                        idx === previewIdx
                          ? 'bg-brand-primary text-white'
                          : 'bg-[#F2F3F7] text-[#0B0B14]/65 hover:bg-black/10'
                      }`}
                    >
                      Q{idx + 1} · {q.category}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-semibold text-[#0B0B14]/45">
                  Interactive
                </span>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B0B14] mb-5">
                {activeQuestion.prompt}
              </h3>

              <div className="space-y-2.5">
                {activeQuestion.options.map((opt) => {
                  const selected = userAnswers[activeQuestion.id]?.optionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => onAnswerQuestion(activeQuestion.id, opt.id)}
                      className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 font-medium text-sm sm:text-base flex items-center justify-between gap-3 transition ${
                        selected
                          ? 'border-brand-primary bg-brand-soft text-[#0B0B14] font-semibold'
                          : 'border-black/10 hover:border-black/30 text-[#0B0B14]/80'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`w-5 h-5 rounded-full shrink-0 border-2 flex items-center justify-center ${
                          selected
                            ? 'border-brand-primary bg-brand-primary text-white'
                            : 'border-black/20'
                        }`}
                      >
                        {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-5 border-t border-black/5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#0B0B14]/55">
                  {questions.length} total questions inside {brand.name}
                </span>
                <button
                  onClick={onJoin}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary hover:underline"
                >
                  See your full matches
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 sm:py-24 bg-[#F7F8FC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              Designed for real connection
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#0B0B14] mt-2">
              How {brand.name} gets you matched.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: SlidersHorizontal,
                title: 'Highlight what matters',
                body: 'Answer questions across lifestyle, dating, and values — then choose how heavily each answer counts toward your match %.',
                accent: 'bg-brand-soft text-brand-primary',
              },
              {
                icon: Sparkles,
                title: 'Transparent compatibility',
                body: 'Before you even send a like, inspect the exact answers you agree on, where you differ, and read each other’s personal notes.',
                accent: 'bg-emerald-50 text-emerald-600',
              },
              {
                icon: MessageCircle,
                title: 'Start better intros',
                body: 'Skip awkward “hey” messages. Send a thoughtful intro tied to a shared question or match prompt to kick off effortless chat.',
                accent: 'bg-pink-50 text-brand-accent',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-3xl p-7 border border-black/5 shadow-sm hover:shadow-card transition"
                >
                  <div className={`w-12 h-12 rounded-2xl ${item.accent} flex items-center justify-center mb-5`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-xl font-extrabold text-[#0B0B14] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#0B0B14]/65 leading-relaxed">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stories */}
      <section id="stories" className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em]">
              “Our first message was a debate about Sunday mornings — two years later we still do slow coffee.”
            </h2>
            <p className="text-sm font-bold text-[#0B0B14]/60">
              — Elena & David, matched at 94% on {brand.name}
            </p>
            <button
              onClick={onJoin}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0B0B14] text-white text-sm font-bold hover:opacity-90 transition"
            >
              Start your story on {brand.name}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {profiles.slice(0, 4).map((p) => (
              <div
                key={p.id}
                onClick={onJoin}
                className="group cursor-pointer rounded-2xl overflow-hidden aspect-[3/4] relative shadow-sm hover:shadow-xl transition"
              >
                <img
                  src={p.photos[0]}
                  alt={p.name}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 to-transparent text-white">
                  <div className="text-sm font-bold">
                    {p.name}, {p.age}
                  </div>
                  <div className="text-[11px] text-white/80 truncate">{p.intent}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B0B14] text-white py-14">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2.5">
            <BrandLogo brand={brand} size="md" inverted />
            <p className="text-sm text-white/60 max-w-sm">
              {brand.tagline} Contact us at {brand.supportEmail}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-white/75">
            <button onClick={onJoin} className="hover:text-white transition">
              Discover
            </button>
            <button onClick={onOpenBrandStudio} className="hover:text-white transition">
              Customize Brand Name
            </button>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/45">
              © {new Date().getFullYear()} {brand.name}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
