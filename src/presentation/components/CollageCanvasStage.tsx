'use client';

import * as React from 'react';
import {
  Download,
  FolderOpen,
  GripHorizontal,
  Loader2,
  Palette,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ExportOptions } from '@/application/ports/ICollageExporter';
import type { CollageConfig, CollageGrid } from '@/domain/entities/Collage';
import type { Track } from '@/domain/entities/Track';
import { hexToRgb, relativeLuminance } from '@/domain/services/colorMath';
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
  type DesktopWindowRect,
} from '@/shared';

const RESOLUTION_PRESETS = [
  { value: '854', label: '854 × 480 px (480p)' },
  { value: '1280', label: '1280 × 720 px (720p)' },
  { value: '1920', label: '1920 × 1080 px (1080p)' },
  { value: '2560', label: '2560 × 1440 px (1440p 2K)' },
  { value: '3840', label: '3840 × 2160 px (2160p 4K)' },
  { value: '7680', label: '7680 × 4320 px (4320p 8K)' },
];

interface CollageCanvasStageProps {
  grid: CollageGrid;
  config: CollageConfig;
  isExporting: boolean;
  isImporting: boolean;
  onUpdateConfig: (patch: Partial<CollageConfig>) => void;
  onExport: (options: ExportOptions) => Promise<void>;
  onSwapCells: (fromIndex: number, toIndex: number) => void;
  onImportExample: (url: string) => Promise<void>;
  onOpenPaletteDrawer: () => void;
  onClearAll: () => void;

  // Desktop window props
  desktopMode: boolean;
  rect: DesktopWindowRect;
  zIndex: number;
  isActive: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  onFocus: () => void;
  onMove: (x: number, y: number) => void;
  onSetRect: (rect: DesktopWindowRect) => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
}

export function CollageCanvasStage({
  grid,
  config,
  isExporting,
  isImporting,
  onUpdateConfig,
  onExport,
  onSwapCells,
  onImportExample,
  onOpenPaletteDrawer,
  onClearAll,
  desktopMode,
  rect,
  zIndex,
  isActive,
  isMinimized,
  isMaximized,
  onFocus,
  onMove,
  onSetRect,
  onMinimize,
  onToggleMaximize,
}: CollageCanvasStageProps) {
  const [hoveredTrack, setHoveredTrack] = React.useState<Track | null>(null);
  const [dragFromIndex, setDragFromIndex] = React.useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null);
  const [zoomPct, setZoomPct] = React.useState(100);
  const [exportFormat, setExportFormat] = React.useState<'png' | 'jpeg' | 'webp'>('png');
  const [targetLongEdgePx, setTargetLongEdgePx] = React.useState<number>(1920);

  const hasTracks = grid.usedTracksCount > 0;
  const aspectRatio = `${grid.cols} / ${grid.rows}`;
  const isLightBackdrop =
    relativeLuminance(hexToRgb(config.backgroundHex || '#0b1829')) > 0.38;

  return (
    <AeroWindow
      title={
        hasTracks
          ? `Collage Studio — ${grid.cols}×${grid.rows} (${grid.usedTracksCount} covers)`
          : 'Collage Studio'
      }
      iconSrc="/icons/collage.svg"
      desktopMode={desktopMode}
      rect={rect}
      minWidth={240}
      minHeight={180}
      zIndex={zIndex}
      isActive={isActive}
      isMinimized={isMinimized}
      isMaximized={isMaximized}
      onFocus={onFocus}
      onMove={onMove}
      onSetRect={onSetRect}
      onMinimize={onMinimize}
      onToggleMaximize={onToggleMaximize}
      bodyClassName="flex flex-col gap-2.5 overflow-hidden"
      headerActions={
        hasTracks ? (
          <div className="hidden sm:flex items-center gap-1">
            <Button
              variant="aero"
              size="sm"
              className="h-5 px-2 text-[10.5px]"
              onClick={onOpenPaletteDrawer}
            >
              <Palette className="h-3 w-3 text-[#8c4373]" />
              Tracks
            </Button>
            <Button
              variant="aero"
              size="sm"
              className="h-5 px-2 text-[10.5px] text-red-900"
              onClick={onClearAll}
              title="Force clear canvas and all loaded tracks"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </Button>
          </div>
        ) : (
          <Button
            variant="aero"
            size="sm"
            className="hidden sm:inline-flex h-5 px-2 text-[10.5px]"
            onClick={onClearAll}
            title="Force reset canvas"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </Button>
        )
      }
    >
      {/* Classic Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#b59eb0] bg-gradient-to-b from-white to-[#f3eaf1] px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <Button
            variant="aero"
            size="sm"
            onClick={() => setZoomPct((z) => Math.max(50, z - 15))}
            disabled={!hasTracks}
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="min-w-[3rem] text-center text-[11px] font-semibold tabular-nums text-slate-800">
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
            <span className="hidden xl:inline-flex items-center gap-1 border border-[#cbb7c7] bg-white px-2 py-0.5 text-[10.5px] text-slate-700">
              <GripHorizontal className="h-3 w-3" />
              Drag tiles to swap
            </span>
          )}
        </div>

        {/* Export controls (480p -> 8K) */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="w-48">
            <Select
              value={String(targetLongEdgePx)}
              onValueChange={(v) => setTargetLongEdgePx(Number(v))}
              disabled={!hasTracks}
            >
              <SelectTrigger className="h-6.5 text-[11px]">
                <SelectValue placeholder="1920 × 1080 px (1080p)" />
              </SelectTrigger>
              <SelectContent>
                {RESOLUTION_PRESETS.map((res) => (
                  <SelectItem key={res.value} value={res.value}>
                    {res.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-20">
            <Select
              value={exportFormat}
              onValueChange={(v) =>
                setExportFormat(v as 'png' | 'jpeg' | 'webp')
              }
              disabled={!hasTracks}
            >
              <SelectTrigger className="h-6.5 text-[11px]">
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
                targetLongEdgePx,
              })
            }
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            {isExporting ? 'Rendering...' : 'Export'}
          </Button>
        </div>
      </div>

      {/* Main Collage Stage (Shows subtle backdrop around collage) */}
      <div className="relative flex min-h-[220px] flex-1 items-center justify-center overflow-auto border border-[#a892a3] bg-[#eadfe8] p-4 shadow-inner">
        {!hasTracks ? (
          <div className="border border-[#968092] bg-[#fcf7fa] p-5 text-center shadow-sm max-w-md">
            <h3 className="text-sm font-bold text-slate-900">
              No Album Covers Loaded Yet
            </h3>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-700">
              Import a YouTube Music playlist, merge multiple playlists, search
              songs, or import your Liked Songs using the Sources window.
            </p>
            <div className="mt-3">
              <Button
                variant="primary"
                size="default"
                disabled={isImporting}
                onClick={() => onImportExample(EXAMPLE_PLAYLIST_URL)}
              >
                {isImporting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FolderOpen className="h-3.5 w-3.5" />
                )}
                {isImporting
                  ? 'Loading Example Playlist...'
                  : 'Load Example Playlist (88 Songs)'}
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="transition-transform duration-150 origin-center"
            style={{
              width: `${Math.min(100, zoomPct)}%`,
              maxWidth: zoomPct > 100 ? `${zoomPct}%` : '680px',
              transform: zoomPct > 100 ? `scale(${zoomPct / 100})` : undefined,
            }}
          >
            <div
              className="mx-auto rounded-[var(--ui-radius)] shadow-[0_10px_28px_rgba(24,10,36,0.34)] transition-colors duration-150"
              style={{
                backgroundColor: config.backgroundHex,
                padding: config.showAeroFrame
                  ? '12px'
                  : `${Math.max(4, config.gapPx)}px`,
                border: config.showAeroFrame
                  ? '1px solid rgba(255,245,252,0.65)'
                  : '1px solid rgba(24,10,36,0.35)',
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
                        className="h-full w-full bg-white/8"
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
                          ? 'ring-2 ring-pink-300 scale-95 z-10'
                          : 'hover:scale-[1.06] hover:z-10 hover:shadow-[0_6px_16px_rgba(0,0,0,0.45)]'
                      }`}
                      style={{
                        borderRadius: `${config.cornerRadiusPx}px`,
                        backgroundColor:
                          track.colorProfile?.dominantHex || '#2b1b2d',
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

              {/* Editable Frame Text */}
              {config.showAeroFrame && (
                <div className="mt-2 flex items-center">
                  <input
                    type="text"
                    value={config.frameText}
                    onChange={(e) =>
                      onUpdateConfig({ frameText: e.target.value })
                    }
                    placeholder="Click to edit frame text..."
                    className={`w-full bg-transparent px-0.5 text-[11px] font-semibold tracking-wide focus:outline-none ${
                      isLightBackdrop
                        ? 'text-slate-900 placeholder:text-slate-900/40 focus:bg-black/5'
                        : 'text-white/95 placeholder:text-white/40 focus:bg-white/10'
                    }`}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Hover Inspector Strip */}
      <div className="flex min-h-[44px] shrink-0 items-center justify-between gap-3 border border-[#b59eb0] bg-white px-2.5 py-1">
        {hoveredTrack ? (
          <>
            <div className="flex min-w-0 items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={hoveredTrack.coverUrl}
                alt={hoveredTrack.title}
                className="h-8 w-8 shrink-0 border border-slate-400 object-cover"
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-slate-900">
                  {hoveredTrack.title}
                </div>
                <div className="truncate text-[10.5px] text-slate-600">
                  {hoveredTrack.artist}
                  {hoveredTrack.album ? ` • ${hoveredTrack.album}` : ''}
                </div>
              </div>
            </div>

            {hoveredTrack.colorProfile && (
              <div className="flex shrink-0 items-center gap-1.5">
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
          <div className="flex w-full items-center justify-between text-[11px] text-slate-600">
            <span>
              {hasTracks
                ? 'Hover any album cover to inspect track info and color palette.'
                : 'Ready to import tracks.'}
            </span>
          </div>
        )}
      </div>
    </AeroWindow>
  );
}
