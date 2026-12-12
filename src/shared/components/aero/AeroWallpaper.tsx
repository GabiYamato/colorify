'use client';

import * as React from 'react';

export type AeroThemeId = 'harmony' | 'aurora' | 'emerald' | 'midnight';

interface AeroWallpaperProps {
  theme: AeroThemeId;
}

const THEME_GRADIENTS: Record<AeroThemeId, string> = {
  harmony:
    'radial-gradient(120% 90% at 15% 10%, #7ad8ff 0%, #2485dc 36%, #0b3c7d 72%, #061c3d 100%)',
  aurora:
    'radial-gradient(110% 85% at 80% 15%, #73ffe0 0%, #1ea2b8 32%, #134a8e 68%, #071936 100%)',
  emerald:
    'radial-gradient(115% 85% at 22% 18%, #b9ff94 0%, #28b89a 36%, #0f5f7a 72%, #06253b 100%)',
  midnight:
    'radial-gradient(120% 90% at 50% 12%, #3970b8 0%, #143266 42%, #081734 78%, #030a18 100%)',
};

export function AeroWallpaper({ theme }: AeroWallpaperProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-all duration-700"
      style={{ background: THEME_GRADIENTS[theme] }}
    >
      {/* Sweeping Aero light ribbons */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-55 mix-blend-screen"
      >
        <defs>
          <linearGradient id="aero-ribbon-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#8ce6ff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#35f2c9" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="aero-ribbon-2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d1f9ff" stopOpacity="0.55" />
            <stop offset="60%" stopColor="#46a8ff" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-80,580 C240,340 620,660 1520,240 L1520,520 C840,780 420,520 -80,760 Z"
          fill="url(#aero-ribbon-1)"
        />
        <path
          d="M-100,220 C360,460 920,120 1520,390 L1520,110 C980,-30 420,240 -100,70 Z"
          fill="url(#aero-ribbon-2)"
        />
      </svg>

      {/* Frutiger Aero glowing bokeh orbs */}
      <div className="absolute -left-20 top-12 h-80 w-80 rounded-full bg-cyan-200/25 blur-3xl" />
      <div className="absolute right-[12%] top-[18%] h-56 w-56 rounded-full border border-white/25 bg-white/10 shadow-[inset_0_2px_24px_rgba(255,255,255,0.45)] blur-[1px]" />
      <div className="absolute left-[26%] bottom-[16%] h-40 w-40 rounded-full border border-white/20 bg-sky-200/15 shadow-[inset_0_2px_18px_rgba(255,255,255,0.35)]" />
      <div className="absolute right-[-4rem] bottom-[-3rem] h-96 w-96 rounded-full bg-teal-300/20 blur-3xl" />

      {/* Subtle top horizon gloss */}
      <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-white/20 to-transparent" />
    </div>
  );
}
