'use client';

import * as React from 'react';
import { LayoutGrid, Monitor } from 'lucide-react';
import type { AeroThemeId } from './AeroWallpaper';
import { cn } from '@/shared/lib/cn';

export interface TaskbarWindowItem {
  id: string;
  title: string;
  icon: React.ReactNode;
  isMinimized: boolean;
  isActive: boolean;
}

interface AeroTaskbarProps {
  windows: TaskbarWindowItem[];
  onClickWindow: (id: string) => void;
  onTileWindows: () => void;
  trackCount: number;
  gridCols: number;
  gridRows: number;
  theme: AeroThemeId;
  onChangeTheme: (theme: AeroThemeId) => void;
  sharpCorners: boolean;
  onToggleCorners: () => void;
  activeSortLabel: string;
}

const THEMES: Array<{ id: AeroThemeId; label: string; color: string }> = [
  { id: 'harmony', label: 'Win7 Harmony', color: '#2892eb' },
  { id: 'aurora', label: 'Vista Aurora', color: '#2ad6c3' },
  { id: 'emerald', label: 'Frutiger Leaf', color: '#57d96c' },
  { id: 'midnight', label: 'Midnight Glass', color: '#1c407a' },
];

export function AeroTaskbar({
  windows,
  onClickWindow,
  onTileWindows,
  trackCount,
  gridCols,
  gridRows,
  theme,
  onChangeTheme,
  sharpCorners,
  onToggleCorners,
  activeSortLabel,
}: AeroTaskbarProps) {
  return (
    <footer className="aero-taskbar fixed inset-x-0 bottom-0 z-[200] flex h-10 items-center justify-between gap-2 px-2 text-white select-none">
      {/* Left: Classic Start / Arrange + Window Taskbar Buttons */}
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <button
          type="button"
          onClick={onTileWindows}
          title="Auto-arrange all windows cleanly on desktop"
          className="flex h-7 shrink-0 items-center gap-1.5 rounded-[var(--ui-radius)] border border-white/60 bg-gradient-to-b from-[#7ccbff] via-[#2684e8] to-[#0f4894] px-2.5 text-[11px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] hover:brightness-110 active:brightness-95 cursor-pointer"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Arrange</span>
        </button>

        <div className="h-5 w-px bg-white/30 mx-0.5 shrink-0" />

        {/* All Open & Minimized Desktop Windows on Taskbar */}
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {windows.map((win) => (
            <button
              key={win.id}
              type="button"
              onClick={() => onClickWindow(win.id)}
              className={cn(
                'flex h-7 min-w-[110px] max-w-[190px] items-center gap-1.5 rounded-[var(--ui-radius)] border px-2 text-left text-[11px] transition-all cursor-pointer',
                win.isActive && !win.isMinimized
                  ? 'border-white/80 bg-gradient-to-b from-white/55 via-white/30 to-sky-300/35 font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_0_8px_rgba(120,200,255,0.45)]'
                  : win.isMinimized
                    ? 'border-white/25 bg-slate-950/30 text-sky-100/75 hover:bg-white/20 hover:text-white'
                    : 'border-white/40 bg-white/18 text-white/95 hover:bg-white/30'
              )}
              title={
                win.isMinimized
                  ? `Restore ${win.title}`
                  : win.isActive
                    ? `Minimize ${win.title}`
                    : `Focus ${win.title}`
              }
            >
              <span className="shrink-0 opacity-90">{win.icon}</span>
              <span className="truncate">{win.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Corners Switch, Wallpaper Squares & Classic System Tray */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onToggleCorners}
          title="Toggle Sharp Square vs Rounded UI Corners"
          className="hidden md:flex h-6 items-center gap-1 rounded-[var(--ui-radius)] border border-white/40 bg-white/15 px-2 text-[10.5px] font-medium text-white hover:bg-white/25 cursor-pointer"
        >
          <Monitor className="h-3 w-3" />
          <span>{sharpCorners ? 'Corners: Square' : 'Corners: Soft'}</span>
        </button>

        {/* Square Aero Wallpaper Swatches */}
        <div className="flex items-center gap-1 border border-white/35 bg-slate-950/35 px-1.5 py-1 rounded-[var(--ui-radius)]">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeTheme(t.id)}
              title={`Wallpaper: ${t.label}`}
              className={cn(
                'h-3 w-3 border transition-transform cursor-pointer',
                theme === t.id
                  ? 'scale-115 border-white shadow-[0_0_5px_rgba(255,255,255,0.9)]'
                  : 'border-white/45 opacity-75 hover:opacity-100'
              )}
              style={{ backgroundColor: t.color }}
            />
          ))}
        </div>

        {/* Classic System Tray Readout */}
        <div className="hidden lg:flex items-center gap-2 border-l border-white/25 pl-2.5 text-[10.5px] text-sky-50">
          <span>{activeSortLabel}</span>
          <span className="opacity-50">|</span>
          <span className="font-semibold tabular-nums">
            {gridCols}×{gridRows} ({trackCount})
          </span>
        </div>
      </div>
    </footer>
  );
}
