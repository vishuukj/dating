import React, { useState } from 'react';
import { Check, Copy, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  BRAND_SUGGESTIONS,
  BRAND_THEME_PRESETS,
  BrandConfig,
  DEFAULT_BRAND,
  LogoMarkId,
  generateBrandExportSnippet,
} from '../config/brand';
import { BrandLogo, BrandMark } from './BrandMark';

interface BrandSettingsModalProps {
  open: boolean;
  brand: BrandConfig;
  onChange: (next: BrandConfig) => void;
  onClose: () => void;
}

const LOGO_MARKS: { id: LogoMarkId; label: string }[] = [
  { id: 'heart-spark', label: 'Heart' },
  { id: 'orbit', label: 'Orbit' },
  { id: 'aperture', label: 'Lens' },
  { id: 'compass', label: 'Compass' },
  { id: 'diamond', label: 'Prism' },
];

export const BrandSettingsModal: React.FC<BrandSettingsModalProps> = ({
  open,
  brand,
  onChange,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const update = (patch: Partial<BrandConfig>) => {
    const next = { ...brand, ...patch };
    if (patch.name !== undefined) {
      const slug = patch.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'app';
      next.domain = `${slug}.app`;
      next.supportEmail = `hello@${slug}.app`;
    }
    onChange(next);
  };

  const handleCopySnippet = async () => {
    const snippet = generateBrandExportSnippet(brand);
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0B14]/55 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-black/5 overflow-hidden animate-popIn max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-black/5 flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-primary mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Live Brand Studio
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#0B0B14]">
              Rename & Customize App
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 text-[#0B0B14]/70 transition"
            aria-label="Close brand settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {/* Live Preview Banner */}
          <div className="rounded-2xl bg-brand-soft p-4 flex items-center justify-between gap-4 border border-black/5">
            <div>
              <BrandLogo brand={brand} size="md" />
              <p className="text-xs text-[#0B0B14]/70 mt-1">{brand.tagline}</p>
            </div>
            <span className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white text-[#0B0B14]/70 shadow-sm">
              Live Preview
            </span>
          </div>

          {/* Name Input + Suggestions */}
          <div>
            <label className="block text-sm font-semibold text-[#0B0B14] mb-1.5">
              App Name
            </label>
            <input
              type="text"
              value={brand.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="Enter any brand name..."
              className="w-full px-4 py-3 rounded-xl border border-black/15 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] font-display font-bold text-lg text-[#0B0B14]"
              maxLength={24}
            />
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {BRAND_SUGGESTIONS.map((suggestion) => {
                const active = brand.name.toLowerCase() === suggestion.toLowerCase();
                return (
                  <button
                    key={suggestion}
                    onClick={() => update({ name: suggestion })}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                      active
                        ? 'bg-brand-primary text-white'
                        : 'bg-[#F4F5F8] text-[#0B0B14]/75 hover:bg-black/10'
                    }`}
                  >
                    {suggestion}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tagline */}
          <div>
            <label className="block text-sm font-semibold text-[#0B0B14] mb-1.5">
              Tagline
            </label>
            <input
              type="text"
              value={brand.tagline}
              onChange={(e) => update({ tagline: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-black/15 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] text-sm text-[#0B0B14]"
              maxLength={70}
            />
          </div>

          {/* Logo Mark */}
          <div>
            <label className="block text-sm font-semibold text-[#0B0B14] mb-2">
              Logo Mark
            </label>
            <div className="grid grid-cols-5 gap-2">
              {LOGO_MARKS.map((item) => {
                const selected = brand.logoMark === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => update({ logoMark: item.id })}
                    className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition ${
                      selected
                        ? 'border-brand-primary bg-brand-soft text-brand-primary'
                        : 'border-black/10 text-[#0B0B14]/65 hover:border-black/25'
                    }`}
                  >
                    <BrandMark mark={item.id} className="w-6 h-6" />
                    <span className="text-[11px] font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme Colors */}
          <div>
            <label className="block text-sm font-semibold text-[#0B0B14] mb-2">
              Color Palette
            </label>
            <div className="flex flex-wrap gap-2">
              {BRAND_THEME_PRESETS.map((preset) => {
                const active = brand.primaryColor === preset.primary;
                return (
                  <button
                    key={preset.id}
                    onClick={() =>
                      update({
                        primaryColor: preset.primary,
                        primaryHover: preset.primaryHover,
                        accentColor: preset.accent,
                        softBg: preset.soft,
                      })
                    }
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-xs font-semibold transition ${
                      active
                        ? 'border-[#0B0B14] bg-white shadow-sm'
                        : 'border-black/10 hover:border-black/25 bg-white'
                    }`}
                  >
                    <span className="flex items-center -space-x-1">
                      <span
                        className="w-4 h-4 rounded-full border border-white"
                        style={{ backgroundColor: preset.primary }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white"
                        style={{ backgroundColor: preset.accent }}
                      />
                    </span>
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Config Hint */}
          <div className="rounded-2xl bg-[#F7F7FA] border border-black/5 p-4">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-bold text-[#0B0B14]">
                Make it permanent in code
              </span>
              <button
                onClick={handleCopySnippet}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy config'}
              </button>
            </div>
            <p className="text-xs text-[#0B0B14]/65 leading-relaxed">
              Changes save instantly to your browser. To change the default name in source code anytime, edit <code className="px-1.5 py-0.5 rounded bg-black/5 font-mono text-[11px]">src/config/brand.ts</code>.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-black/5 bg-[#FAFAFC] flex items-center justify-between gap-3">
          <button
            onClick={() => onChange(DEFAULT_BRAND)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B0B14]/60 hover:text-[#0B0B14] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset default
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-brand-primary text-white text-sm font-bold shadow-pop transition"
          >
            Done — Save {brand.name}
          </button>
        </div>
      </div>
    </div>
  );
};
