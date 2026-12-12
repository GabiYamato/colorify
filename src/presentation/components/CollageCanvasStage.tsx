'use client';

import * as React from 'react';
import {
  Download,
  Disc3,
  GripHorizontal,
  Loader2,
  Palette,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ExportOptions } from '@/application/ports/ICollageExporter';
import type { CollageConfig, CollageGrid } from '@/domain/entities/Collage';
import type { Track } from '@/domain/entities/Track';
import { EXAMPLE_PLAYLIST_URL } from '../hooks/useColorifyWorkbench';
import {
  AeroColorChip,
  AeroWindow,
  Badge,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared';

interface CollageCanvasStageProps {
  grid: CollageGrid;
  config: CollageConfig;
  isExporting: boolean;
  isImporting: boolean;
  onExport: (options: ExportOptions) => Promise<void>;
  onSwapCells: (fromIndex: number, toIndex: number) => void;
  onImportExample: (url: string) => Promise<void>;
  onOpenPaletteDrawer: () => void;
}

export function CollageCanvasStage({
  grid,
  config,
  isExporting,
  isImporting,
  onExport,
  onSwapCells,
  onImportExample,
  onOpenPaletteDrawer,
}: CollageCanvasStageProps) {
  const [hoveredTrack, setHoveredTrack] = React.useState<Track | null>(null);
  const [dragFromIndex, setDragFromIndex] = React.useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null);
  const [zoomPct, setZoomPct] = React.useState(100);
  const [exportFormat, setExportFormat] = React.useState<'png' | 'jpeg' | 'webp'>('png');
  const [tileSizePx, setTileSizePx] = React.useState<number>(300);

  const hasTracks = grid.usedTracksCount > 0;
  const aspectRatio = `${grid.cols} / ${grid.rows}`;

  return (
    <AeroWindow
      title="Colorify Collage Studio"
      icon={<Disc3 className="h-3.5 w-3.5" />}
      className="h-full"
      bodyClassName="flex flex-col gap-3"
      badge={
        hasTracks ? (
          <Badge variant="emerald">
            {grid.cols}×{grid.rows} • {grid.usedTracksCount} covers
          </Badge>
        ) : (
          <Badge variant="aero">Ready</Badge>
        )
      }
      headerActions={
        hasTracks ? (
          <div className="hidden sm:flex items-center gap-1.5 mr-1">
            <Button
              variant="aero"
              size="sm"
              className="h-6 px-2 text-[10.5px]"
              onClick={onOpenPaletteDrawer}
            >
              <Palette className="h-3 w-3 text-[#1768c7]" />
              Inspect Tracks
            </Button>
          </div>
        ) : undefined
      }
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-sky-900/15 bg-gradient-to-b from-white to-[#eef5fc] px-3 py-2 shadow-sm">
        <div className="flex items-center gap-2">
          <Button
            variant="aero"
            size="sm"
            onClick={() => setZoomPct((z) => Math.max(50, z - 15))}
            disabled={!hasTracks}
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="min-w-[3.2rem] text-center text-[11px] font-semibold tabular-nums text-slate-700">
            {zoomPct}%
          </span>
          <Button
            variant="aero"
            size="sm"
            onClick={() => setZoomPct((z) => Math.min(160, z + 15))}
            disabled={!hasTracks}
            title="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>

          {hasTracks && (
            <span className="hidden xl:inline-flex items-center gap-1 rounded-full bg-sky-100/80 px-2.5 py-0.5 text-[10.5px] font-medium text-[#0c3c75]">
              <GripHorizontal className="h-3 w-3" />
              Drag any tile to customize order
            </span>
          )}
        </div>

        {/* Export controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="w-32">
            <Select
              value={String(tileSizePx)}
              onValueChange={(v) => setTileSizePx(Number(v))}
              disabled={!hasTracks}
            >
              <SelectTrigger className="h-7 text-[11px]">
                <SelectValue placeholder="HD (300px)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="180">Compact (180px)</SelectItem>
                <SelectItem value="300">HD (300px)</SelectItem>
                <SelectItem value="512">Ultra (512px)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-22">
            <Select
              value={exportFormat}
              onValueChange={(v) =>
                setExportFormat(v as 'png' | 'jpeg' | 'webp')
              }
              disabled={!hasTracks}
            >
              <SelectTrigger className="h-7 text-[11px]">
                <SelectValue placeholder="PNG" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="png">PNG</SelectItem>
                <SelectItem value="jpeg">JPEG</SelectItem>
                <SelectItem value="webp">WebP</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="primary"
            size="sm"
            disabled={!hasTracks || isExporting}
            onClick={() =>
              onExport({
                format: exportFormat,
                tileSizePx,
              })
            }
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            {isExporting ? 'Rendering...' : 'Export Collage'}
          </Button>
        </div>
      </div>

      {/* Main Collage Stage */}
      <div className="relative flex min-h-[420px] flex-1 items-center justify-center overflow-auto rounded-[8px] border border-sky-900/20 bg-gradient-to-br from-[#dceaf8]/70 via-[#eef6ff]/70 to-[#cde3f8]/70 p-4 shadow-inner">
        {!hasTracks ? (
          <div className="aero-window max-w-md rounded-[12px] p-1.5 text-center">
            <div className="aero-panel-inner space-y-3 rounded-[8px] px-6 py-7">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/80 bg-gradient-to-b from-[#7cd4ff] via-[#2687eb] to-[#0f4896] text-white shadow-[0_6px_18px_rgba(20,90,180,0.4)]">
                <Sparkles className="h-7 w-7" />
              </div>
              <h3 className="text-base font-bold text-[#0a2346]">
                Turn Your YouTube Music Into Color Art
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Import a playlist, combine multiple playlists, search a few favorite
                songs, or paste your Liked Songs. Colorify analyzes every album cover
                in OKLab color space and arranges them smoothly.
              </p>
              <div className="pt-1">
                <Button
                  variant="primary"
                  size="lg"
                  disabled={isImporting}
                  onClick={() => onImportExample(EXAMPLE_PLAYLIST_URL)}
                >
                  {isImporting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {isImporting
                    ? 'Loading Demo Playlist...'
                    : 'Try Example Playlist (88 Songs)'}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div
            className="transition-transform duration-200 origin-center"
            style={{
              width: `${Math.min(100, zoomPct)}%`,
              maxWidth: zoomPct > 100 ? `${zoomPct}%` : '720px',
              transform: zoomPct > 100 ? `scale(${zoomPct / 100})` : undefined,
            }}
          >
            <div
              className="mx-auto rounded-[10px] shadow-[0_18px_45px_rgba(5,20,48,0.38)] transition-all duration-300"
              style={{
                backgroundColor: config.backgroundHex,
                padding: config.showAeroFrame ? '14px' : `${config.gapPx}px`,
                border: config.showAeroFrame
                  ? '1px solid rgba(255,255,255,0.65)'
                  : '1px solid rgba(15,35,70,0.25)',
              }}
            >
              <div
                className="grid w-full"
                style={{
                  aspectRatio,
                  gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))`,
                  gap: `${config.gapPx}px`,
                }}
              >
                {grid.cells.map((cell) => {
                  const track = cell.track;
                  const isDragTarget = dragOverIndex === cell.index;

                  if (!track) {
                    return (
                      <div
                        key={`empty-${cell.index}`}
                        className="h-full w-full bg-white/5"
                        style={{ borderRadius: `${config.cornerRadiusPx}px` }}
                      />
                    );
                  }

                  return (
                    <div
                      key={`${cell.index}-${track.id}`}
                      draggable
                      onDragStart={() => setDragFromIndex(cell.index)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverIndex !== cell.index) {
                          setDragOverIndex(cell.index);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverIndex === cell.index) setDragOverIndex(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (
                          dragFromIndex !== null &&
                          dragFromIndex !== cell.index
                        ) {
                          onSwapCells(dragFromIndex, cell.index);
                        }
                        setDragFromIndex(null);
                        setDragOverIndex(null);
                      }}
                      onDragEnd={() => {
                        setDragFromIndex(null);
                        setDragOverIndex(null);
                      }}
                      onMouseEnter={() => setHoveredTrack(track)}
                      onMouseLeave={() =>
                        setHoveredTrack((curr) =>
                          curr?.id === track.id ? null : curr
                        )
                      }
                      className={`group relative aspect-square w-full overflow-hidden cursor-grab active:cursor-grabbing transition-transform duration-150 ${
                        isDragTarget
                          ? 'ring-2 ring-cyan-300 scale-95 z-10'
                          : 'hover:scale-[1.06] hover:z-10 hover:shadow-[0_6px_16px_rgba(0,0,0,0.45)]'
                      }`}
                      style={{
                        borderRadius: `${config.cornerRadiusPx}px`,
                        backgroundColor:
                          track.colorProfile?.dominantHex || '#163052',
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={track.highResCoverUrl || track.coverUrl}
                        alt={`${track.title} — ${track.artist}`}
                        loading="lazy"
                        className="h-full w-full object-cover pointer-events-none select-none"
                      />
                    </div>
                  );
                })}
              </div>

              {config.showAeroFrame && (
                <div className="mt-2.5 flex items-center justify-between px-0.5 text-[10.5px] font-semibold tracking-wide text-white/85">
                  <span>
                    COLORIFY • {grid.usedTracksCount} TRACKS ({grid.cols}×{grid.rows})
                  </span>
                  <span className="uppercase opacity-75">{config.sortMode}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Hover Inspector Strip */}
      <div className="flex min-h-[48px] items-center justify-between gap-3 rounded-[6px] border border-sky-900/15 bg-white/85 px-3 py-1.5">
        {hoveredTrack ? (
          <>
            <div className="flex min-w-0 items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={hoveredTrack.coverUrl}
                alt={hoveredTrack.title}
                className="h-9 w-9 shrink-0 rounded-[4px] border border-slate-300 object-cover shadow-sm"
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-slate-900">
                  {hoveredTrack.title}
                </div>
                <div className="truncate text-[11px] text-slate-600">
                  {hoveredTrack.artist}
                  {hoveredTrack.album ? ` • ${hoveredTrack.album}` : ''}
                </div>
              </div>
            </div>

            {hoveredTrack.colorProfile && (
              <div className="flex shrink-0 items-center gap-2">
                <div className="hidden sm:flex items-center gap-1">
                  {hoveredTrack.colorProfile.paletteHexes.map((hex, i) => (
                    <AeroColorChip key={`${hex}-${i}`} hex={hex} size="sm" />
                  ))}
                </div>
                <Badge variant="aero" className="font-mono text-[10.5px]">
                  <AeroColorChip
                    hex={hoveredTrack.colorProfile.dominantHex}
                    size="sm"
                  />
                  {hoveredTrack.colorProfile.dominantHex}
                </Badge>
              </div>
            )}
          </>
        ) : (
          <div className="flex w-full items-center justify-between text-[11px] text-slate-500">
            <span>
              {hasTracks
                ? 'Hover any album cover to inspect its track details and extracted OKLab color palette.'
                : 'Import a playlist or search songs on the left to build your color collage.'}
            </span>
            {hasTracks && (
              <span className="hidden sm:inline font-medium text-[#1662bc]">
                {config.shape === 'square' ? 'Square' : `Rectangle (${config.aspectRatio})`}
              </span>
            )}
          </div>
        )}
      </div>
    </AeroWindow>
  );
}
