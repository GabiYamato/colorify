'use client';

import * as React from 'react';
import { Disc3 } from 'lucide-react';
import { AeroTaskbar, AeroWallpaper, Badge, TooltipProvider } from '@/shared';
import { useColorifyWorkbench } from '../hooks/useColorifyWorkbench';
import { CollageCanvasStage } from './CollageCanvasStage';
import { SortControlsPanel } from './SortControlsPanel';
import { SourceImporterPanel } from './SourceImporterPanel';
import { TrackPaletteDrawer } from './TrackPaletteDrawer';

const SORT_LABELS: Record<string, string> = {
  'top-to-bottom': 'Top → Bottom',
  'bottom-to-top': 'Bottom → Top',
  gradient: '2D Gradient',
  'center-outward': 'Center → Outward',
  custom: 'Custom Drag',
};

export function ColorifyWorkbench() {
  const wb = useColorifyWorkbench();
  const [paletteOpen, setPaletteOpen] = React.useState(false);

  return (
    <TooltipProvider delayDuration={200}>
      <AeroWallpaper theme={wb.aeroTheme} />

      <div className="relative flex min-h-screen flex-col pb-20">
        {/* Top Floating Aero Desktop Header */}
        <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/75 bg-gradient-to-b from-[#82d8ff] via-[#2184ea] to-[#0b3e87] text-white shadow-[0_6px_18px_rgba(4,24,62,0.42),inset_0_1px_0_rgba(255,255,255,0.8)]">
              <Disc3 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white drop-shadow-[0_2px_6px_rgba(3,18,45,0.65)]">
                  Colorify
                </h1>
                <Badge variant="aero" className="text-[10px]">
                  Aero Studio
                </Badge>
              </div>
              <p className="text-[11.5px] text-sky-100/90 drop-shadow-[0_1px_3px_rgba(3,18,45,0.6)]">
                YouTube Music Album Cover Collage Generator • Perceptual OKLab Color Sorter
              </p>
            </div>
          </div>
        </header>

        {/* Main 2-Column Aero Desktop Layout */}
        <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-4 px-4 py-2 lg:grid-cols-[360px_minmax(0,1fr)]">
          {/* Left Control Windows */}
          <div className="flex flex-col gap-4">
            <SourceImporterPanel
              sources={wb.sources}
              deduplicate={wb.deduplicate}
              onChangeDeduplicate={wb.setDeduplicate}
              isImporting={wb.isImporting}
              importError={wb.importError}
              statusMessage={wb.statusMessage}
              analysisProgress={wb.analysisProgress}
              searchResults={wb.searchResults}
              isSearching={wb.isSearching}
              onImportUrls={wb.importFromUrls}
              onImportLikedSongs={wb.importLikedSongsDump}
              onSearchSongs={wb.searchTracks}
              onAddSearchHit={wb.addSearchHit}
              onRemoveSource={wb.removeSource}
              onClearAll={wb.clearAllTracks}
            />

            <SortControlsPanel
              config={wb.config}
              onUpdateConfig={wb.updateConfig}
              onShuffleCustom={wb.shuffleCustomOrder}
              trackCount={wb.tracks.filter((t) => t.included).length}
            />
          </div>

          {/* Right Collage Studio Stage */}
          <div className="min-w-0">
            <CollageCanvasStage
              grid={wb.grid}
              config={wb.config}
              isExporting={wb.isExporting}
              isImporting={wb.isImporting}
              onExport={wb.exportCollage}
              onSwapCells={wb.swapCollageCells}
              onImportExample={wb.importFromUrls}
              onOpenPaletteDrawer={() => setPaletteOpen(true)}
            />
          </div>
        </main>
      </div>

      <TrackPaletteDrawer
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        tracks={wb.tracks}
        onToggleInclude={wb.toggleTrackIncluded}
        onRemoveTrack={wb.removeTrack}
      />

      <AeroTaskbar
        trackCount={wb.tracks.filter((t) => t.included).length}
        gridCols={wb.grid.cols}
        gridRows={wb.grid.rows}
        spectrumHexes={wb.spectrumHexes}
        theme={wb.aeroTheme}
        onChangeTheme={wb.setAeroTheme}
        onOpenPaletteDrawer={() => setPaletteOpen(true)}
        activeSortLabel={SORT_LABELS[wb.config.sortMode] || wb.config.sortMode}
      />
    </TooltipProvider>
  );
}
