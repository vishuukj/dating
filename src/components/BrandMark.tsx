import React from 'react';
import { BrandConfig, LogoMarkId } from '../config/brand';

interface BrandMarkProps {
  mark: LogoMarkId;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ mark, className = 'w-6 h-6' }) => {
  switch (mark) {
    case 'orbit':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="2.8" />
          <ellipse cx="16" cy="16" rx="14" ry="5.5" transform="rotate(-28 16 16)" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="24" cy="10" r="2.6" fill="var(--brand-accent)" />
        </svg>
      );
    case 'aperture':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="24" height="24" rx="8" stroke="currentColor" strokeWidth="2.8" />
          <circle cx="16" cy="16" r="5" fill="var(--brand-accent)" />
          <path d="M16 4V11M16 21V28M4 16H11M21 16H28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2.8" />
          <path d="M21.5 10.5L18.2 18.2L10.5 21.5L13.8 13.8L21.5 10.5Z" fill="var(--brand-accent)" />
        </svg>
      );
    case 'diamond':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 3L29 16L16 29L3 16L16 3Z" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="4.5" fill="var(--brand-accent)" />
        </svg>
      );
    case 'heart-spark':
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 26.5C16 26.5 5.5 20.1 5.5 12.1C5.5 8.5 8.3 5.8 11.7 5.8C13.8 5.8 15.6 6.9 16 8.3C16.4 6.9 18.2 5.8 20.3 5.8C23.7 5.8 26.5 8.5 26.5 12.1C26.5 20.1 16 26.5 16 26.5Z"
            fill="currentColor"
          />
          <circle cx="24.5" cy="7.5" r="3" fill="var(--brand-accent)" />
        </svg>
      );
  }
};

interface BrandLogoProps {
  brand: BrandConfig;
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  brand,
  size = 'md',
  inverted = false,
  className = '',
}) => {
  const sizes = {
    sm: { icon: 'w-6 h-6', text: 'text-lg tracking-tight' },
    md: { icon: 'w-7 h-7', text: 'text-[22px] tracking-[-0.03em]' },
    lg: { icon: 'w-9 h-9', text: 'text-3xl tracking-[-0.04em]' },
  }[size];

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <span className={inverted ? 'text-white' : 'text-brand-primary'}>
        <BrandMark mark={brand.logoMark} className={sizes.icon} />
      </span>
      <span
        className={`font-display font-extrabold leading-none ${sizes.text} ${
          inverted ? 'text-white' : 'text-[#0B0B14]'
        }`}
      >
        {brand.name}
      </span>
    </span>
  );
};
