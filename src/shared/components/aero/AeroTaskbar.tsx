'use client';

import * as React from 'react';
import { Disc3, Grid2x2, Palette, Sparkles } from 'lucide-react';
import type { AeroThemeId } from './AeroWallpaper';
import { cn } from '@/shared/lib/cn';

interface AeroTaskbarProps {
  trackCount: number;
  gridCols: number;
  gridRows: number;
  spectrumHexes: string[];
  theme: AeroThemeId;
  onChangeTheme: (theme: AeroThemeId) => void;
  onOpenPaletteDrawer: () => void;
  activeSortLabel: string;
}

const THEMES: Array<{ id: AeroThemeId; label: string; dot: string }> = [
  { id: 'harmony', label: 'Win7 Harmony', dot: '#2892eb' },
  { id: 'aurora', label: 'Vista Aurora', dot: '#2ad6c3' },
  { id: 'emerald', label: 'Frutiger Leaf', dot: '#57d96c' },
  { id: 'midnight', label: 'Midnight Glass', dot: '#1c407a' },
];

export function AeroTaskbar({
  trackCount,
  gridCols,
  gridRows,
  spectrumHexes,
  theme,
  onChangeTheme,
  onOpenPaletteDrawer,
  activeSortLabel,
}: AeroTaskbarProps) {
  return (
    <footer className="aero-taskbar fixed inset-x-0 bottom-0 z-40 flex h-11 items-center justify-between gap-3 px-3 text-white select-none">
      {/* Left: Classic Win7 Start Orb + Active Task Pills */}
      <div className="flex items-center gap-2.5">
        <div
          title="Colorify — Windows Aero Edition"
          className="group relative flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-gradient-to-b from-[#7cd4ff] via-[#1c7ee6] to-[#0a3c82] shadow-[0_0_14px_rgba(74,186,255,0.75),inset_0_2px_4px_rgba(255,255,255,0.85)]"
        >
          <Disc3 className="h-5 w-5 text-white drop-shadow" />
          <span className="pointer-events-none absolute inset-x-1 top-0.5 h-3.5 rounded-full bg-gradient-to-b from-white/75 to-transparent" />
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 rounded-[4px] border border-white/45 bg-white/20 px-2.5 py-1 text-[11px] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]">
            <Grid2x2 className="h-3.5 w-3.5 text-cyan-200" />
            <span>
              {gridCols}×{gridRows} Collage
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenPaletteDrawer}
            className="flex items-center gap-1.5 rounded-[4px] border border-white/35 bg-white/12 px-2.5 py-1 text-[11px] font-medium hover:bg-white/25 transition-colors cursor-pointer"
          >
            <Palette className="h-3.5 w-3.5 text-emerald-200" />
            <span>Tracks & Swatches ({trackCount})</span>
          </button>
        </div>
      </div>

      {/* Center: Live Extracted Spectrum Bar */}
      <div className="hidden md:flex flex-1 max-w-md items-center gap-2">
        <span className="text-[10px] uppercase tracking-wider text-sky-100/85">
          Spectrum
        </span>
        <div className="flex h-3.5 flex-1 overflow-hidden rounded-full border border-white/55 bg-slate-900/40 shadow-inner">
          {spectrumHexes.length > 0 ? (
            spectrumHexes.map((hex, i) => (
              <div
                key={`${hex}-${i}`}
                className="h-full flex-1 transition-colors duration-300"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))
          ) : (
            <div className="h-full w-full bg-gradient-to-r from-sky-400/30 via-teal-300/30 to-blue-500/30" />
          )}
        </div>
      </div>

      {/* Right: Aero Wallpaper Switcher + System Tray */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1 rounded-full border border-white/35 bg-slate-950/30 px-2 py-1">
          <Sparkles className="mr-0.5 h-3 w-3 text-cyan-200" />
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeTheme(t.id)}
              title={`Aero Wallpaper: ${t.label}`}
              className={cn(
                'h-3.5 w-3.5 rounded-full border transition-transform cursor-pointer',
                theme === t.id
                  ? 'scale-125 border-white shadow-[0_0_8px_rgba(255,255,255,0.9)]'
                  : 'border-white/40 opacity-75 hover:opacity-100'
              )}
              style={{ backgroundColor: t.dot }}
            />
          ))}
        </div>

        <div className="hidden lg:flex flex-col items-end leading-tight text-[10.5px] text-sky-50/90 border-l border-white/25 pl-2.5">
          <span className="font-semibold">{activeSortLabel}</span>
          <span className="text-sky-200/80">{trackCount} songs loaded</span>
        </div>
      </div>
    </footer>
  );
}
