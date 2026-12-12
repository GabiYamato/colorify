'use client';

import * as React from 'react';
import {
  FolderOpen,
  LayoutGrid,
  ListMusic,
  ListOrdered,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AeroDesktopIcon,
  AeroLoginScreen,
  AeroTaskbar,
  AeroWallpaper,
  TooltipProvider,
  type DesktopWindowRect,
  type TaskbarWindowItem,
} from '@/shared';
import { useColorifyWorkbench } from '../hooks/useColorifyWorkbench';
import { CollageCanvasStage } from './CollageCanvasStage';
import { SortControlsPanel } from './SortControlsPanel';
import { SourceImporterPanel } from './SourceImporterPanel';
import { TrackPaletteDrawer } from './TrackPaletteDrawer';

type WindowId = 'sources' | 'controls' | 'studio' | 'tracks';

interface WindowState {
  rect: DesktopWindowRect;
  zIndex: number;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
}

const SORT_LABELS: Record<string, string> = {
  'top-to-bottom': 'Top → Bottom',
  'bottom-to-top': 'Bottom → Top',
  gradient: '2D Gradient',
  'center-outward': 'Center → Outward',
  custom: 'Custom Drag',
};

function computeTiledWindows(
  vw: number,
  vh: number,
  openPreset: 'desktop-only' | 'playlist-maker' = 'desktop-only'
): Record<WindowId, WindowState> {
  const safeW = Math.max(1024, vw);
  const safeH = Math.max(660, vh);
  const usableH = safeH - 52;
  const gap = 10;
  const leftW = Math.min(350, Math.max(300, Math.round(safeW * 0.27)));
  const sourcesH = Math.round((usableH - gap * 3) * 0.45);
  const controlsH = usableH - gap * 3 - sourcesH;
  const studioX = gap * 2 + leftW;
  const studioW = safeW - studioX - gap;
  const opened = openPreset === 'playlist-maker';

  return {
    sources: {
      rect: { x: gap, y: gap, width: leftW, height: sourcesH },
      zIndex: 11,
      isOpen: opened,
      isMinimized: false,
      isMaximized: false,
    },
    controls: {
      rect: { x: gap, y: gap * 2 + sourcesH, width: leftW, height: controlsH },
      zIndex: 12,
      isOpen: opened,
      isMinimized: false,
      isMaximized: false,
    },
    studio: {
      rect: { x: studioX, y: gap, width: studioW, height: usableH - gap * 2 },
      zIndex: 13,
      isOpen: opened,
      isMinimized: false,
      isMaximized: false,
    },
    tracks: {
      rect: {
        x: Math.round((safeW - 580) / 2),
        y: Math.round((usableH - 460) / 2),
        width: 580,
        height: 460,
      },
      zIndex: 14,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
    },
  };
}

export function ColorifyWorkbench() {
  const wb = useColorifyWorkbench();
  const [loggedIn, setLoggedIn] = React.useState(false);
  const [sharpCorners, setSharpCorners] = React.useState(true);
  const [desktopMode, setDesktopMode] = React.useState(true);
  const [activeId, setActiveId] = React.useState<WindowId>('studio');
  const [selectedIcon, setSelectedIcon] = React.useState<string | null>(null);
  const topZRef = React.useRef(20);
  const [windows, setWindows] = React.useState<Record<WindowId, WindowState>>(() =>
    computeTiledWindows(1280, 800, 'desktop-only')
  );

  React.useEffect(() => {
    const syncViewport = () => {
      setDesktopMode(window.innerWidth >= 1024);
    };
    const raf = requestAnimationFrame(() => {
      syncViewport();
      setWindows(
        computeTiledWindows(window.innerWidth, window.innerHeight, 'desktop-only')
      );
    });
    window.addEventListener('resize', syncViewport);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncViewport);
    };
  }, []);

  const focusWindow = React.useCallback((id: WindowId) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isOpen: true,
        isMinimized: false,
        zIndex: nextZ,
      },
    }));
    setActiveId(id);
  }, []);

  const openPlaylistMaker = React.useCallback(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const tiled = computeTiledWindows(vw, vh, 'playlist-maker');
    topZRef.current += 3;
    const baseZ = topZRef.current;
    setWindows((prev) => ({
      ...tiled,
      sources: { ...tiled.sources, zIndex: baseZ - 2 },
      controls: { ...tiled.controls, zIndex: baseZ - 1 },
      studio: { ...tiled.studio, zIndex: baseZ },
      tracks: prev.tracks,
    }));
    setActiveId('studio');
  }, []);

  const moveWindow = React.useCallback((id: WindowId, x: number, y: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], rect: { ...prev[id].rect, x, y } },
    }));
  }, []);

  const resizeWindow = React.useCallback(
    (id: WindowId, width: number, height: number) => {
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], rect: { ...prev[id].rect, width, height } },
      }));
    },
    []
  );

  const minimizeWindow = React.useCallback((id: WindowId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true },
    }));
    setActiveId((curr) => (curr === id ? 'studio' : curr));
  }, []);

  const toggleMaximizeWindow = React.useCallback((id: WindowId) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isOpen: true,
        isMaximized: !prev[id].isMaximized,
        isMinimized: false,
        zIndex: nextZ,
      },
    }));
    setActiveId(id);
  }, []);

  const handleTaskbarWindowClick = React.useCallback(
    (id: string) => {
      const wid = id as WindowId;
      const win = windows[wid];
      if (!win) return;
      if (!win.isOpen || win.isMinimized) {
        focusWindow(wid);
      } else if (activeId === wid) {
        minimizeWindow(wid);
      } else {
        focusWindow(wid);
      }
    },
    [windows, activeId, focusWindow, minimizeWindow]
  );

  const handleTileWindows = React.useCallback(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const fresh = computeTiledWindows(vw, vh, 'playlist-maker');
    setWindows((prev) => ({
      sources: {
        ...fresh.sources,
        isOpen: prev.sources.isOpen,
        isMinimized: false,
      },
      controls: {
        ...fresh.controls,
        isOpen: prev.controls.isOpen,
        isMinimized: false,
      },
      studio: {
        ...fresh.studio,
        isOpen: prev.studio.isOpen,
        isMinimized: false,
      },
      tracks: {
        ...fresh.tracks,
        isOpen: prev.tracks.isOpen,
        isMinimized: prev.tracks.isMinimized,
      },
    }));
  }, []);

  const taskbarWindows: TaskbarWindowItem[] = [
    {
      id: 'sources',
      title: 'YouTube Music Sources',
      icon: <ListMusic className="h-3.5 w-3.5" />,
      isOpen: windows.sources.isOpen,
      isMinimized: windows.sources.isMinimized,
      isActive: activeId === 'sources',
    },
    {
      id: 'controls',
      title: 'Grid & Color Sorting',
      icon: <SlidersHorizontal className="h-3.5 w-3.5" />,
      isOpen: windows.controls.isOpen,
      isMinimized: windows.controls.isMinimized,
      isActive: activeId === 'controls',
    },
    {
      id: 'studio',
      title: 'Collage Studio',
      icon: <LayoutGrid className="h-3.5 w-3.5" />,
      isOpen: windows.studio.isOpen,
      isMinimized: windows.studio.isMinimized,
      isActive: activeId === 'studio',
    },
    {
      id: 'tracks',
      title: `Track Inspector (${wb.tracks.length})`,
      icon: <ListOrdered className="h-3.5 w-3.5" />,
      isOpen: windows.tracks.isOpen,
      isMinimized: windows.tracks.isMinimized,
      isActive: activeId === 'tracks',
    },
  ];

  return (
    <TooltipProvider delayDuration={200}>
      <div
        data-ui-corners={sharpCorners ? 'sharp' : 'rounded'}
        className="relative min-h-screen w-full"
      >
        {!loggedIn && (
          <AeroLoginScreen
            theme={wb.aeroTheme}
            onEnterDesktop={() => setLoggedIn(true)}
          />
        )}

        <AeroWallpaper theme={wb.aeroTheme} />

        {/* Windows Aero Desktop Surface */}
        <main
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedIcon(null);
          }}
          className={
            desktopMode
              ? 'relative h-screen w-full overflow-hidden pb-10'
              : 'flex flex-col gap-3 p-2.5 pb-14'
          }
        >
          {/* Classic Windows Aero Desktop Shortcut Icons */}
          <div
            className={
              desktopMode
                ? 'absolute top-3 left-3 z-[2] grid grid-flow-col grid-rows-5 gap-2'
                : 'flex flex-wrap gap-2'
            }
          >
            <AeroDesktopIcon
              label="Playlist Maker"
              icon={<FolderOpen className="h-6 w-6" />}
              accentGradient="from-[#92e4ff] via-[#2b8ded] to-[#0c4592]"
              selected={selectedIcon === 'playlist-maker'}
              onOpen={() => {
                setSelectedIcon('playlist-maker');
                openPlaylistMaker();
              }}
            />
            <AeroDesktopIcon
              label="Music Sources"
              icon={<ListMusic className="h-6 w-6" />}
              accentGradient="from-[#80f2dc] via-[#1ea896] to-[#0b5968]"
              selected={selectedIcon === 'sources'}
              onOpen={() => {
                setSelectedIcon('sources');
                focusWindow('sources');
              }}
            />
            <AeroDesktopIcon
              label="Grid & Color Sort"
              icon={<SlidersHorizontal className="h-6 w-6" />}
              accentGradient="from-[#b6e6ff] via-[#3c83de] to-[#17468c]"
              selected={selectedIcon === 'controls'}
              onOpen={() => {
                setSelectedIcon('controls');
                focusWindow('controls');
              }}
            />
            <AeroDesktopIcon
              label="Collage Studio"
              icon={<LayoutGrid className="h-6 w-6" />}
              accentGradient="from-[#a6d4ff] via-[#336fd6] to-[#123378]"
              selected={selectedIcon === 'studio'}
              onOpen={() => {
                setSelectedIcon('studio');
                focusWindow('studio');
              }}
            />
            <AeroDesktopIcon
              label="Track Inspector"
              icon={<ListOrdered className="h-6 w-6" />}
              accentGradient="from-[#b7f4b2] via-[#2ea653] to-[#105c32]"
              selected={selectedIcon === 'tracks'}
              onOpen={() => {
                setSelectedIcon('tracks');
                focusWindow('tracks');
              }}
            />
          </div>

          {windows.sources.isOpen && (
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
              desktopMode={desktopMode}
              rect={windows.sources.rect}
              zIndex={windows.sources.zIndex}
              isActive={activeId === 'sources'}
              isMinimized={windows.sources.isMinimized}
              isMaximized={windows.sources.isMaximized}
              onFocus={() => focusWindow('sources')}
              onMove={(x, y) => moveWindow('sources', x, y)}
              onResize={(w, h) => resizeWindow('sources', w, h)}
              onMinimize={() => minimizeWindow('sources')}
              onToggleMaximize={() => toggleMaximizeWindow('sources')}
            />
          )}

          {windows.controls.isOpen && (
            <SortControlsPanel
              config={wb.config}
              onUpdateConfig={wb.updateConfig}
              onShuffleCustom={wb.shuffleCustomOrder}
              trackCount={wb.tracks.filter((t) => t.included).length}
              sharpCorners={sharpCorners}
              onToggleSharpCorners={setSharpCorners}
              desktopMode={desktopMode}
              rect={windows.controls.rect}
              zIndex={windows.controls.zIndex}
              isActive={activeId === 'controls'}
              isMinimized={windows.controls.isMinimized}
              isMaximized={windows.controls.isMaximized}
              onFocus={() => focusWindow('controls')}
              onMove={(x, y) => moveWindow('controls', x, y)}
              onResize={(w, h) => resizeWindow('controls', w, h)}
              onMinimize={() => minimizeWindow('controls')}
              onToggleMaximize={() => toggleMaximizeWindow('controls')}
            />
          )}

          {windows.studio.isOpen && (
            <CollageCanvasStage
              grid={wb.grid}
              config={wb.config}
              isExporting={wb.isExporting}
              isImporting={wb.isImporting}
              onExport={wb.exportCollage}
              onSwapCells={wb.swapCollageCells}
              onImportExample={wb.importFromUrls}
              onOpenPaletteDrawer={() => focusWindow('tracks')}
              desktopMode={desktopMode}
              rect={windows.studio.rect}
              zIndex={windows.studio.zIndex}
              isActive={activeId === 'studio'}
              isMinimized={windows.studio.isMinimized}
              isMaximized={windows.studio.isMaximized}
              onFocus={() => focusWindow('studio')}
              onMove={(x, y) => moveWindow('studio', x, y)}
              onResize={(w, h) => resizeWindow('studio', w, h)}
              onMinimize={() => minimizeWindow('studio')}
              onToggleMaximize={() => toggleMaximizeWindow('studio')}
            />
          )}

          {windows.tracks.isOpen && (
            <TrackPaletteDrawer
              tracks={wb.tracks}
              onToggleInclude={wb.toggleTrackIncluded}
              onRemoveTrack={wb.removeTrack}
              desktopMode={desktopMode}
              rect={windows.tracks.rect}
              zIndex={windows.tracks.zIndex}
              isActive={activeId === 'tracks'}
              isMinimized={windows.tracks.isMinimized}
              isMaximized={windows.tracks.isMaximized}
              onFocus={() => focusWindow('tracks')}
              onMove={(x, y) => moveWindow('tracks', x, y)}
              onResize={(w, h) => resizeWindow('tracks', w, h)}
              onMinimize={() => minimizeWindow('tracks')}
              onToggleMaximize={() => toggleMaximizeWindow('tracks')}
            />
          )}
        </main>

        <AeroTaskbar
          windows={taskbarWindows}
          onClickWindow={handleTaskbarWindowClick}
          onOpenAllPlaylistMaker={openPlaylistMaker}
          onTileWindows={handleTileWindows}
          onLockScreen={() => setLoggedIn(false)}
          trackCount={wb.tracks.filter((t) => t.included).length}
          gridCols={wb.grid.cols}
          gridRows={wb.grid.rows}
          theme={wb.aeroTheme}
          onChangeTheme={wb.setAeroTheme}
          sharpCorners={sharpCorners}
          onToggleCorners={() => {
            const nextSharp = !sharpCorners;
            setSharpCorners(nextSharp);
            wb.updateConfig({ cornerRadiusPx: nextSharp ? 0 : 6 });
          }}
          activeSortLabel={SORT_LABELS[wb.config.sortMode] || wb.config.sortMode}
        />
      </div>
    </TooltipProvider>
  );
}
