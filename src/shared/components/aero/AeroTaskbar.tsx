'use client';

import * as React from 'react';
import { LayoutGrid, Lock, Monitor } from 'lucide-react';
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
  { id: 'bubbles', label: 'Aero Bubbles & Grass', color: '#5fb848' },
  { id: 'ocean', label: 'Frutiger Ocean', color: '#1b94e6' },
  { id: 'emerald', label: 'Emerald City', color: '#2ea873' },
  { id: 'aurora', label: 'Blue Aurora', color: '#164d9c' },
];

export function AeroTaskbar({
  windows,
  onClickWindow,
  onOpenAllPlaylistMaker,
  onTileWindows,
  onLockScreen,
  trackCount,
  gridCols,
  gridRows,
  theme,
  onChangeTheme,
  sharpCorners,
  onToggleCorners,
  activeSortLabel,
}: AeroTaskbarProps) {
  const [startOpen, setStartOpen] = React.useState(false);
  const startRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!startOpen) return;
    const onDown = (e: PointerEvent) => {
      if (startRef.current && !startRef.current.contains(e.target as Node)) {
        setStartOpen(false);
      }
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [startOpen]);

  const openWindows = windows.filter((w) => w.isOpen);

  return (
    <div ref={startRef}>
      {startOpen && (
        <div className="aero-window fixed bottom-11 left-1.5 z-[250] w-64 p-1.5 select-none">
          <div className="aero-panel-inner divide-y divide-[#c6d3e1] p-1">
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
                <span>Playlist Maker (Open All)</span>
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
                <span>YouTube Music Sources</span>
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
                <span>Grid & Color Sorting</span>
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
                <span>Arrange Open Windows</span>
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
                <span>Lock / Welcome Screen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="aero-taskbar fixed inset-x-0 bottom-0 z-[200] flex h-10 items-center justify-between gap-2 px-2 text-white select-none">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStartOpen((o) => !o)}
            className={cn(
              'flex h-7 shrink-0 items-center gap-1.5 rounded-[var(--ui-radius)] border px-2.5 text-[11px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] hover:brightness-110 cursor-pointer',
              startOpen
                ? 'border-white bg-gradient-to-b from-[#96dcff] via-[#3494f2] to-[#1355ab]'
                : 'border-white/65 bg-gradient-to-b from-[#7ccbff] via-[#2684e8] to-[#0f4894]'
            )}
          >
            <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true">
              <rect x="1" y="1" width="5.2" height="5.2" fill="#f35325" />
              <rect x="7.5" y="1" width="5.2" height="5.2" fill="#81bc06" />
              <rect x="1" y="7.5" width="5.2" height="5.2" fill="#05a6f0" />
              <rect x="7.5" y="7.5" width="5.2" height="5.2" fill="#ffba08" />
            </svg>
            <span>Start</span>
          </button>

          <button
            type="button"
            onClick={onTileWindows}
            title="Auto-arrange open windows cleanly"
            className="hidden sm:flex h-7 shrink-0 items-center gap-1 rounded-[var(--ui-radius)] border border-white/40 bg-white/15 px-2 text-[11px] font-medium text-white hover:bg-white/25 cursor-pointer"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Arrange</span>
          </button>

          <div className="h-5 w-px bg-white/30 mx-0.5 shrink-0" />

          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {openWindows.map((win) => (
              <button
                key={win.id}
                type="button"
                onClick={() => onClickWindow(win.id)}
                className={cn(
                  'flex h-7 min-w-[110px] max-w-[185px] items-center gap-1.5 rounded-[var(--ui-radius)] border px-2 text-left text-[11px] transition-all cursor-pointer',
                  win.isActive && !win.isMinimized
                    ? 'border-white/85 bg-gradient-to-b from-white/55 via-white/30 to-sky-300/40 font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_0_8px_rgba(120,200,255,0.45)]'
                    : win.isMinimized
                      ? 'border-white/25 bg-slate-950/35 text-sky-100/75 hover:bg-white/20 hover:text-white'
                      : 'border-white/45 bg-white/20 text-white/95 hover:bg-white/32'
                )}
                title={
                  win.isMinimized
                    ? `Restore ${win.title}`
                    : win.isActive
                      ? `Minimize ${win.title}`
                      : `Focus ${win.title}`
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={win.iconSrc} alt="" className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{win.title}</span>
              </button>
            ))}
          </div>
        </div>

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

          <div className="hidden lg:flex items-center gap-2 border-l border-white/25 pl-2.5 text-[10.5px] text-sky-50">
            <span>{activeSortLabel}</span>
            <span className="opacity-50">|</span>
            <span className="font-semibold tabular-nums">
              {gridCols}×{gridRows} ({trackCount})
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
