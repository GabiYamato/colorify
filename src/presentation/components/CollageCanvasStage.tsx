'use client';

import * as React from 'react';
import {
  Download,
  FolderOpen,
  GripHorizontal,
  LayoutGrid,
  Loader2,
  Palette,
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
  type DesktopWindowRect,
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

export function CollageCanvasStage({
  grid,
  config,
  isExporting,
  isImporting,
  onExport,
  onSwapCells,
  onImportExample,
  onOpenPaletteDrawer,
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
      title={
        hasTracks
          ? `Collage Studio — ${grid.cols}×${grid.rows} (${grid.usedTracksCount} covers)`
          : 'Collage Studio'
      }
      icon={<LayoutGrid className="h-3.5 w-3.5" />}
      desktopMode={desktopMode}
      rect={rect}
      minWidth={400}
      minHeight={340}
      zIndex={zIndex}
      isActive={isActive}
      isMinimized={isMinimized}
      isMaximized={isMaximized}
      onFocus={onFocus}
      onMove={onMove}
      onResize={onResize}
      onMinimize={onMinimize}
      onToggleMaximize={onToggleMaximize}
      bodyClassName="flex flex-col gap-2.5 overflow-hidden"
      headerActions={
        hasTracks ? (
          <Button
            variant="aero"
            size="sm"
            className="hidden sm:inline-flex h-5 px-2 text-[10.5px]"
            onClick={onOpenPaletteDrawer}
          >
            <Palette className="h-3 w-3 text-[#1759a8]" />
            Tracks
          </Button>
        ) : undefined
      }
    >
      {/* Classic Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#9eb3c8] bg-gradient-to-b from-white to-[#e6eef7] px-2.5 py-1.5">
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
            <span className="hidden xl:inline-flex items-center gap-1 border border-[#b4c6d8] bg-white px-2 py-0.5 text-[10.5px] text-slate-700">
              <GripHorizontal className="h-3 w-3" />
              Drag tiles to swap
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
              <SelectTrigger className="h-6.5 text-[11px]">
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
                tileSizePx,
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

      {/* Main Collage Stage */}
      <div className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-auto border border-[#8fa4ba] bg-[#dde6f0] p-4 shadow-inner">
        {!hasTracks ? (
          <div className="border border-[#7f9db9] bg-[#f4f7fb] p-5 text-center shadow-sm max-w-md">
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
              className="mx-auto rounded-[var(--ui-radius)] shadow-[0_10px_28px_rgba(5,20,48,0.34)] transition-all duration-200"
              style={{
                backgroundColor: config.backgroundHex,
                padding: config.showAeroFrame ? '12px' : `${config.gapPx}px`,
                border: config.showAeroFrame
                  ? '1px solid rgba(255,255,255,0.6)'
                  : '1px solid rgba(15,35,70,0.35)',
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
                <div className="mt-2 flex items-center justify-between px-0.5 text-[10.5px] font-semibold tracking-wide text-white/85">
                  <span>
                    {grid.usedTracksCount} TRACKS ({grid.cols}×{grid.rows})
                  </span>
                  <span className="uppercase opacity-75">{config.sortMode}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Hover Inspector Strip */}
      <div className="flex min-h-[44px] shrink-0 items-center justify-between gap-3 border border-[#9eb3c8] bg-white px-2.5 py-1">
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
            {hasTracks && (
              <span className="hidden sm:inline font-medium text-[#1659a8]">
                {config.shape === 'square' ? 'Square' : `Rectangle (${config.aspectRatio})`}
              </span>
            )}
          </div>
        )}
      </div>
    </AeroWindow>
  );
}
