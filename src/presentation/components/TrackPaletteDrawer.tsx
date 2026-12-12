'use client';

import * as React from 'react';
import { ListOrdered, Trash2 } from 'lucide-react';
import type { Track } from '@/domain/entities/Track';
import {
  AeroColorChip,
  AeroWindow,
  Badge,
  ScrollArea,
  Switch,
  type DesktopWindowRect,
} from '@/shared';

interface TrackPaletteDrawerProps {
  tracks: Track[];
  onToggleInclude: (trackId: string) => void;
  onRemoveTrack: (trackId: string) => void;

  // Desktop window props
  desktopMode: boolean;
  rect: DesktopWindowRect;
  zIndex: number;
  isActive: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  onFocus: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (w: number, h: number) => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
}

export function TrackPaletteDrawer({
  tracks,
  onToggleInclude,
  onRemoveTrack,
  desktopMode,
  rect,
  zIndex,
  isActive,
  isMinimized,
  isMaximized,
  onFocus,
  onMove,
  onResize,
  onMinimize,
  onToggleMaximize,
}: TrackPaletteDrawerProps) {
  const includedCount = tracks.filter((t) => t.included).length;

  return (
    <AeroWindow
      title={`Tracks & Swatches (${includedCount}/${tracks.length})`}
      icon={<ListOrdered className="h-3.5 w-3.5" />}
      desktopMode={desktopMode}
      rect={rect}
      minWidth={320}
      minHeight={260}
      zIndex={zIndex}
      isActive={isActive}
      isMinimized={isMinimized}
      isMaximized={isMaximized}
      onFocus={onFocus}
      onMove={onMove}
      onResize={onResize}
      onMinimize={onMinimize}
      onToggleMaximize={onToggleMaximize}
    >
      {tracks.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-600">
          No tracks loaded yet. Import a playlist or add songs first.
        </p>
      ) : (
        <ScrollArea className="h-full pr-1.5">
          <div className="space-y-1">
            {tracks.map((t, index) => (
              <div
                key={t.id}
                className={`flex items-center gap-2 border px-2 py-1 transition-colors ${
                  t.included
                    ? 'border-[#b8c7d7] bg-white'
                    : 'border-slate-300 bg-slate-100 opacity-60'
                }`}
              >
                <span className="w-6 text-right text-[10.5px] font-medium tabular-nums text-slate-500">
                  {index + 1}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={t.coverUrl}
                  alt={t.title}
                  className="h-9 w-9 shrink-0 border border-slate-400 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-slate-900">
                    {t.title}
                  </div>
                  <div className="truncate text-[10.5px] text-slate-600">
                    {t.artist}
                    {t.sourceTitle ? ` • ${t.sourceTitle}` : ''}
                  </div>
                </div>

                {t.colorProfile ? (
                  <div className="hidden sm:flex items-center gap-1">
                    <AeroColorChip hex={t.colorProfile.dominantHex} size="md" />
                    <Badge variant="aero" className="font-mono text-[10px]">
                      {t.colorProfile.dominantHex}
                    </Badge>
                  </div>
                ) : (
                  <Badge variant="amber">Pending</Badge>
                )}

                <Switch
                  checked={t.included}
                  onCheckedChange={() => onToggleInclude(t.id)}
                />
                <button
                  type="button"
                  onClick={() => onRemoveTrack(t.id)}
                  title="Remove track"
                  className="p-1 text-slate-500 hover:bg-slate-200 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </AeroWindow>
  );
}
