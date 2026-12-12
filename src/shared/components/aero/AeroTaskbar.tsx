'use client';

import * as React from 'react';
import { LayoutGrid, Lock, Monitor, Square } from 'lucide-react';
import type { AeroThemeId } from './AeroWallpaper';
import { cn } from '@/shared/lib/cn';

export interface TaskbarWindowItem {
  id: string;
  title: string;
  iconSrc: string;
  isOpen: boolean;
  isMinimized: boolean;
  isActive: boolean;
}

interface AeroTaskbarProps {
  windows: TaskbarWindowItem[];
  onClickWindow: (id: string) => void;
  onOpenAllPlaylistMaker: () => void;
  onTileWindows: () => void;
  onLockScreen: () => void;
  theme: AeroThemeId;
  onChangeTheme: (theme: AeroThemeId) => void;
  sharpCorners: boolean;
  onToggleCorners: () => void;
}

const THEMES: Array<{ id: AeroThemeId; label: string; thumb?: string }> = [
  { id: 'bubbles', label: 'Aero Bubbles', thumb: '/wallpapers/aero-bubbles.jpg' },
  { id: 'ocean', label: 'Frutiger Ocean', thumb: '/wallpapers/aero-ocean.jpg' },
  { id: 'emerald', label: 'Emerald City', thumb: '/wallpapers/aero-emerald.jpg' },
  { id: 'aurora', label: 'Blue Aurora' },
];

export function AeroTaskbar({
  windows,
  onClickWindow,
  onOpenAllPlaylistMaker,
  onTileWindows,
  onLockScreen,
  theme,
  onChangeTheme,
  sharpCorners,
  onToggleCorners,
}: AeroTaskbarProps) {
  const [startOpen, setStartOpen] = React.useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = React.useState(false);
  const barRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!startOpen && !themeMenuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setStartOpen(false);
        setThemeMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [startOpen, themeMenuOpen]);

  const openWindows = windows.filter((w) => w.isOpen);

  return (
    <div ref={barRef}>
      {startOpen && (
        <div className="aero-window fixed bottom-11 left-1.5 z-[250] w-60 p-1.5 select-none">
          <div className="aero-panel-inner divide-y divide-[#d6c5d3] p-1">
            <div className="space-y-0.5 pb-1">
              <button
                type="button"
                onClick={() => {
                  onOpenAllPlaylistMaker();
                  setStartOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs font-semibold text-slate-900 hover:bg-[#3399ff] hover:text-white cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/folder.svg" alt="" className="h-4 w-4 shrink-0" />
                <span>Playlist Maker</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClickWindow('sources');
                  setStartOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs text-slate-800 hover:bg-[#3399ff] hover:text-white cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/music.svg" alt="" className="h-4 w-4 shrink-0" />
                <span>Music Sources</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClickWindow('controls');
                  setStartOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs text-slate-800 hover:bg-[#3399ff] hover:text-white cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/graphics.svg" alt="" className="h-4 w-4 shrink-0" />
                <span>Grid &amp; Color Sort</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClickWindow('studio');
                  setStartOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs text-slate-800 hover:bg-[#3399ff] hover:text-white cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/collage.svg" alt="" className="h-4 w-4 shrink-0" />
                <span>Collage Studio</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClickWindow('tracks');
                  setStartOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs text-slate-800 hover:bg-[#3399ff] hover:text-white cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/tracks.svg" alt="" className="h-4 w-4 shrink-0" />
                <span>Track Inspector</span>
              </button>
            </div>

            <div className="space-y-0.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  onTileWindows();
                  setStartOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs text-slate-800 hover:bg-[#3399ff] hover:text-white cursor-pointer"
              >
                <Monitor className="h-4 w-4 shrink-0" />
                <span>Arrange Windows</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStartOpen(false);
                  onLockScreen();
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs text-slate-800 hover:bg-[#3399ff] hover:text-white cursor-pointer"
              >
                <Lock className="h-4 w-4 shrink-0" />
                <span>Lock Screen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {themeMenuOpen && (
        <div className="aero-window fixed bottom-11 right-2 z-[250] w-48 p-1.5 select-none">
          <div className="aero-panel-inner space-y-1 p-1.5">
            <div className="px-1 text-[10.5px] font-semibold text-slate-700">
              Desktop Wallpaper
            </div>
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onChangeTheme(t.id);
                  setThemeMenuOpen(false);
                }}
                className={cn(
                  'flex w-full items-center gap-2 px-1.5 py-1 text-left text-[11px] cursor-pointer',
                  theme === t.id
                    ? 'bg-[#3399ff] text-white font-semibold'
                    : 'text-slate-800 hover:bg-[#f2dfec]'
                )}
              >
                {t.thumb ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={t.thumb}
                    alt=""
                    className="h-4 w-6 shrink-0 border border-slate-500 object-cover"
                  />
                ) : (
                  <span className="h-4 w-6 shrink-0 border border-slate-500 bg-gradient-to-br from-sky-400 to-blue-900" />
                )}
                <span className="truncate">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <footer className="aero-taskbar fixed inset-x-0 bottom-0 z-[200] flex h-10 items-center justify-between gap-2 px-2 text-white select-none">
        {/* Left: Start Icon + Arrange Icon + Compact Window Buttons */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setThemeMenuOpen(false);
              setStartOpen((o) => !o);
            }}
            title="Start Menu"
            className={cn(
              'flex h-7 w-9 shrink-0 items-center justify-center rounded-[var(--ui-radius)] border text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] hover:brightness-110 cursor-pointer',
              startOpen
                ? 'border-white bg-gradient-to-b from-[#f3b6d8] via-[#b05893] to-[#692b5a]'
                : 'border-white/65 bg-gradient-to-b from-[#99ceff] via-[#4a7fd8] to-[#24428a]'
            )}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <rect x="1" y="1" width="5.2" height="5.2" fill="#f35325" />
              <rect x="7.5" y="1" width="5.2" height="5.2" fill="#81bc06" />
              <rect x="1" y="7.5" width="5.2" height="5.2" fill="#05a6f0" />
              <rect x="7.5" y="7.5" width="5.2" height="5.2" fill="#ffba08" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onTileWindows}
            title="Arrange Open Windows"
            className="flex h-7 w-8 shrink-0 items-center justify-center rounded-[var(--ui-radius)] border border-white/40 bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>

          <div className="h-5 w-px bg-white/30 mx-0.5 shrink-0" />

          {/* Open / Minimized Windows (Icon + Short Title) */}
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {openWindows.map((win) => (
              <button
                key={win.id}
                type="button"
                onClick={() => onClickWindow(win.id)}
                className={cn(
                  'flex h-7 min-w-[36px] max-w-[140px] items-center gap-1.5 rounded-[var(--ui-radius)] border px-2 text-left text-[11px] transition-all cursor-pointer',
                  win.isActive && !win.isMinimized
                    ? 'border-white/85 bg-gradient-to-b from-white/55 via-pink-100/30 to-rose-200/30 font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_0_8px_rgba(240,175,215,0.45)]'
                    : win.isMinimized
                      ? 'border-white/25 bg-slate-950/35 text-pink-100/75 hover:bg-white/20 hover:text-white'
                      : 'border-white/45 bg-white/20 text-white/95 hover:bg-white/32'
                )}
                title={win.title}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={win.iconSrc} alt="" className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline truncate">{win.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right System Tray (Icon-only controls) */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onToggleCorners}
            title={
              sharpCorners
                ? 'UI Corners: Square (click for Soft)'
                : 'UI Corners: Soft (click for Square)'
            }
            className="flex h-7 w-8 items-center justify-center rounded-[var(--ui-radius)] border border-white/40 bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <Square
              className={cn(
                'h-3.5 w-3.5 transition-all',
                !sharpCorners && 'rounded-sm'
              )}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setStartOpen(false);
              setThemeMenuOpen((o) => !o);
            }}
            title="Change Desktop Wallpaper"
            className="flex h-7 w-8 items-center justify-center rounded-[var(--ui-radius)] border border-white/40 bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/theme.svg" alt="Theme" className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onLockScreen}
            title="Lock / Welcome Screen"
            className="flex h-7 w-8 items-center justify-center rounded-[var(--ui-radius)] border border-white/40 bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
          </button>
        </div>
      </footer>
    </div>
  );
}
