'use client';

import * as React from 'react';

export type AeroThemeId = 'bubbles' | 'ocean' | 'emerald' | 'aurora';

interface AeroWallpaperProps {
  theme: AeroThemeId;
}

const PHOTO_WALLPAPERS: Partial<Record<AeroThemeId, string>> = {
  bubbles: '/wallpapers/aero-bubbles.jpg',
  ocean: '/wallpapers/aero-ocean.jpg',
  emerald: '/wallpapers/aero-emerald.jpg',
};

export function AeroWallpaper({ theme }: AeroWallpaperProps) {
  const photoSrc = PHOTO_WALLPAPERS[theme];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#0b336b]"
    >
      {photoSrc ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            alt=""
            className="h-full w-full object-cover object-center select-none"
          />
          {/* Very subtle rose-pink Aero glass tint over wallpaper */}
          <div className="absolute inset-0 bg-gradient-to-b from-pink-200/14 via-rose-200/8 to-fuchsia-950/25" />
        </>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(120% 90% at 15% 10%, #7ad8ff 0%, #2485dc 36%, #0b3c7d 72%, #061c3d 100%)',
          }}
        >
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
        </div>
      )}
    </div>
  );
}
