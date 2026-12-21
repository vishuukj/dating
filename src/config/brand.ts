/**
 * Single Source of Truth for App Branding.
 *
 * Want to rename the app permanently?
 * Edit the values in DEFAULT_BRAND below — every header, button, title,
 * footer, email, and onboarding screen updates automatically.
 *
 * You can also change the name LIVE right inside the app via the
 * "Customize Brand" button in the navigation bar or footer.
 */

export type LogoMarkId = 'heart-spark' | 'orbit' | 'aperture' | 'compass' | 'diamond';

export interface BrandThemePreset {
  id: string;
  label: string;
  primary: string;
  primaryHover: string;
  accent: string;
  soft: string;
}

export interface BrandConfig {
  name: string;
  tagline: string;
  domain: string;
  supportEmail: string;
  logoMark: LogoMarkId;
  primaryColor: string;
  primaryHover: string;
  accentColor: string;
  softBg: string;
}

export const BRAND_THEME_PRESETS: BrandThemePreset[] = [
  {
    id: 'royal-electric',
    label: 'Electric Blue',
    primary: '#0500BE',
    primaryHover: '#040096',
    accent: '#FF2E7A',
    soft: '#EEF0FF',
  },
  {
    id: 'cobalt-coral',
    label: 'Cobalt & Coral',
    primary: '#1446D9',
    primaryHover: '#0F38B0',
    accent: '#FF5A5F',
    soft: '#ECF2FF',
  },
  {
    id: 'plum-pop',
    label: 'Velvet Plum',
    primary: '#6D28D9',
    primaryHover: '#5B21B6',
    accent: '#EC4899',
    soft: '#F5F0FF',
  },
  {
    id: 'forest-ember',
    label: 'Emerald & Rose',
    primary: '#065F46',
    primaryHover: '#064E3B',
    accent: '#F43F5E',
    soft: '#ECFDF5',
  },
  {
    id: 'obsidian-pink',
    label: 'Noir & Magenta',
    primary: '#11111B',
    primaryHover: '#232333',
    accent: '#FF2E7A',
    soft: '#F4F4F8',
  },
];

export const DEFAULT_BRAND: BrandConfig = {
  name: 'Kindred',
  tagline: 'Match on what actually matters.',
  domain: 'kindred.app',
  supportEmail: 'hello@kindred.app',
  logoMark: 'heart-spark',
  primaryColor: '#0500BE',
  primaryHover: '#040096',
  accentColor: '#FF2E7A',
  softBg: '#EEF0FF',
};

export const BRAND_SUGGESTIONS = [
  'Kindred',
  'TrueNote',
  'Commonly',
  'Wavelength',
  'Sparkly',
  'Align',
  'Uncommon',
  'GoodMatch',
];

const STORAGE_KEY = 'dating_app_brand_config_v1';

export function loadBrandConfig(): BrandConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BRAND;
    const parsed = JSON.parse(raw) as Partial<BrandConfig>;
    return {
      ...DEFAULT_BRAND,
      ...parsed,
      name: parsed.name?.trim() ? parsed.name.trim() : DEFAULT_BRAND.name,
      tagline: parsed.tagline?.trim() ? parsed.tagline.trim() : DEFAULT_BRAND.tagline,
    };
  } catch {
    return DEFAULT_BRAND;
  }
}

export function saveBrandConfig(config: BrandConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

export function applyBrandToDocument(config: BrandConfig): void {
  document.title = `${config.name} — ${config.tagline}`;
  const root = document.documentElement;
  root.style.setProperty('--brand-primary', config.primaryColor);
  root.style.setProperty('--brand-primary-hover', config.primaryHover);
  root.style.setProperty('--brand-accent', config.accentColor);
  root.style.setProperty('--brand-soft', config.softBg);
}

export function generateBrandExportSnippet(config: BrandConfig): string {
  return `export const DEFAULT_BRAND: BrandConfig = {
  name: '${config.name.replace(/'/g, "\\'")}',
  tagline: '${config.tagline.replace(/'/g, "\\'")}',
  domain: '${config.domain.replace(/'/g, "\\'")}',
  supportEmail: '${config.supportEmail.replace(/'/g, "\\'")}',
  logoMark: '${config.logoMark}',
  primaryColor: '${config.primaryColor}',
  primaryHover: '${config.primaryHover}',
  accentColor: '${config.accentColor}',
  softBg: '${config.softBg}',
};`;
}
