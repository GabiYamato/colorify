'use client';

import * as React from 'react';
import { Trash2 } from 'lucide-react';
import type { Track } from '@/domain/entities/Track';
import {
  AeroColorChip,
  Badge,
  Dialog,
  DialogContent,
  ScrollArea,
  Switch,
} from '@/shared';

interface TrackPaletteDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tracks: Track[];
  onToggleInclude: (trackId: string) => void;
  onRemoveTrack: (trackId: string) => void;
}

export function TrackPaletteDrawer({
  open,
  onOpenChange,
  tracks,
  onToggleInclude,
  onRemoveTrack,
}: TrackPaletteDrawerProps) {
  const includedCount = tracks.filter((t) => t.included).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={`Track & Color Palette Inspector (${includedCount}/${tracks.length} active)`}
        className="max-w-2xl"
      >
        {tracks.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-600">
            No tracks loaded yet. Import a playlist or add songs first.
          </p>
        ) : (
          <ScrollArea className="h-[60vh] pr-2">
            <div className="space-y-1.5">
              {tracks.map((t, index) => (
                <div
                  key={t.id}
                  className={`flex items-center gap-2.5 rounded-[5px] border px-2.5 py-1.5 transition-colors ${
                    t.included
                      ? 'border-sky-900/15 bg-white/90'
                      : 'border-slate-300/60 bg-slate-100/70 opacity-60'
                  }`}
                >
                  <span className="w-6 text-right text-[10.5px] font-medium tabular-nums text-slate-400">
                    {index + 1}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.coverUrl}
                    alt={t.title}
                    className="h-10 w-10 shrink-0 rounded-[4px] border border-slate-300 object-cover"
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
                    <div className="hidden sm:flex items-center gap-1.5">
                      <AeroColorChip
                        hex={t.colorProfile.dominantHex}
                        size="md"
                      />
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
                    className="rounded p-1 text-slate-400 hover:bg-red-100 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
