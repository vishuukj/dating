# Kindred (Easily Renameable Compatibility Dating App)

An OkCupid-inspired compatibility dating app built with **React + TypeScript + Vite + Tailwind CSS**.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

## Change the Brand Name Anytime

### Option 1 — Live in the UI (No Code Needed)
Click **Rename App** / **Rename** in the top navigation bar (or inside the **Profile** tab) to:
- Change the **App Name** (updates header, hero, footer, email, document title, modals, and buttons live)
- Change the **Tagline**
- Switch the **Logo Mark** (`Heart`, `Orbit`, `Lens`, `Compass`, `Prism`)
- Switch the **Color Palette** preset
- Copy the generated TypeScript snippet to save permanently in source code

### Option 2 — Permanently in One Config File
Edit `DEFAULT_BRAND` in [`src/config/brand.ts`](src/config/brand.ts):

```ts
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
```

## Features Included
- **Editorial Landing Page** with layered portrait preview and interactive live mini-quiz
- **DoubleTake (Discover)** card stack with keyboard shortcuts (`←` pass, `→` like, `I` full profile), Undo, and Intro composer
- **Matches Grid** with live search, intent filter, online filter, min match % slider, and sorting
- **Likes & Matches** tabs (*Likes You*, *Mutual Matches*, *You Liked*) with mutual match celebration modal
- **Messages** two-pane chat inbox with smart quiz-based icebreakers, typing indicator, and simulated replies
- **Match Questions** compatibility quiz engine with acceptable partner answers, importance weights, optional notes, and real-time weighted match % recalculation
- **Profile Editor** with local browser persistence
