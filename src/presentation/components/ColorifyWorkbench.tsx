'use client';

import * as React from 'react';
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
import { AeroAdWindow } from './AeroAdWindow';
import { CollageCanvasStage } from './CollageCanvasStage';
import { SortControlsPanel } from './SortControlsPanel';
import { SourceImporterPanel } from './SourceImporterPanel';
import { TrackPaletteDrawer } from './TrackPaletteDrawer';

type WindowId = 'sources' | 'controls' | 'studio' | 'tracks' | 'ad';

interface WindowState {
  rect: DesktopWindowRect;
  zIndex: number;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
}

function computeTiledWindows(
  vw: number,
  vh: number,
  openPreset: 'desktop-only' | 'playlist-maker' = 'desktop-only'
): Record<WindowId, WindowState> {
  const safeW = Math.max(1024, vw);
  const safeH = Math.max(660, vh);
  const usableH = safeH - 52;
  const gap = 10;
  const leftW = Math.min(340, Math.max(280, Math.round(safeW * 0.23)));
  const rightAdW = Math.min(220, Math.max(170, Math.round(safeW * 0.15)));
  const sourcesH = Math.round((usableH - gap * 3) * 0.45);
  const controlsH = usableH - gap * 3 - sourcesH;
  const studioX = gap * 2 + leftW;
  const studioW = safeW - leftW - rightAdW - gap * 4;
  const adX = studioX + studioW + gap;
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
    ad: {
      rect: {
        x: adX,
        y: gap,
        width: rightAdW,
        height: usableH - gap * 2,
      },
      zIndex: 15,
      isOpen: true,
      isMinimized: false,
      isMaximized: false,
    },
  };
}

export function ColorifyWorkbench() {
  const wb = useColorifyWorkbench();
  const [noticeAccepted, setNoticeAccepted] = React.useState(false);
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

  const ensureStudioVisible = React.useCallback(() => {
    setWindows((prev) => {
      if (prev.studio.isOpen && !prev.studio.isMinimized) return prev;
      topZRef.current += 1;
      return {
        ...prev,
        studio: {
          ...prev.studio,
          isOpen: true,
          isMinimized: false,
          zIndex: topZRef.current,
        },
      };
    });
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
      ad: prev.ad,
    }));
    setActiveId('studio');
  }, []);

  const moveWindow = React.useCallback((id: WindowId, x: number, y: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], rect: { ...prev[id].rect, x, y } },
    }));
  }, []);

  const setWindowRect = React.useCallback(
    (id: WindowId, rect: DesktopWindowRect) => {
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], rect },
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
      ad: {
        ...fresh.ad,
        isOpen: prev.ad.isOpen,
        isMinimized: prev.ad.isMinimized,
      },
    }));
  }, []);

  const taskbarWindows: TaskbarWindowItem[] = [
    {
      id: 'sources',
      title: 'Sources',
      iconSrc: '/icons/music.svg',
      isOpen: windows.sources.isOpen,
      isMinimized: windows.sources.isMinimized,
      isActive: activeId === 'sources',
    },
    {
      id: 'controls',
      title: 'Grid & Sort',
      iconSrc: '/icons/graphics.svg',
      isOpen: windows.controls.isOpen,
      isMinimized: windows.controls.isMinimized,
      isActive: activeId === 'controls',
    },
    {
      id: 'studio',
      title: 'Studio',
      iconSrc: '/icons/collage.svg',
      isOpen: windows.studio.isOpen,
      isMinimized: windows.studio.isMinimized,
      isActive: activeId === 'studio',
    },
    {
      id: 'tracks',
      title: `Tracks (${wb.tracks.length})`,
      iconSrc: '/icons/tracks.svg',
      isOpen: windows.tracks.isOpen,
      isMinimized: windows.tracks.isMinimized,
      isActive: activeId === 'tracks',
    },
    {
      id: 'ad',
      title: 'pls don close',
      iconSrc: '/icons/theme.svg',
      isOpen: windows.ad.isOpen,
      isMinimized: windows.ad.isMinimized,
      isActive: activeId === 'ad',
    },
  ];

  return (
    <TooltipProvider delayDuration={200}>
      <div
        data-ui-corners={sharpCorners ? 'sharp' : 'rounded'}
        className="relative min-h-screen w-full"
      >
        {!noticeAccepted && (
          <div className="fixed inset-0 z-[600] flex items-center justify-center bg-slate-950/55 backdrop-blur-[3px] p-4 select-none">
            <div className="aero-window w-full max-w-sm p-[6px]">
              <div className="aero-titlebar-sheen flex items-center justify-between px-2 py-1">
                <span className="aero-title-halo text-[12px] font-semibold text-[#0b1f3d]">
                  Notice
                </span>
                <button
                  type="button"
                  onClick={() => setNoticeAccepted(true)}
                  className="flex h-[18px] w-[32px] items-center justify-center border border-slate-900/50 bg-gradient-to-b from-[#f7948e] via-[#db433b] to-[#b8201a] text-white text-xs cursor-pointer"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>
              <div className="aero-panel-inner space-y-4 p-4 text-center">
                <p className="text-sm font-bold tracking-wide text-slate-900">
                  ONLY Youtube MUSIC is supported
                </p>
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setNoticeAccepted(true)}
                    className="aero-btn-primary px-6 py-1 text-xs font-semibold cursor-pointer"
                  >
                    OK
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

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
              iconSrc="/icons/folder.svg"
              selected={selectedIcon === 'playlist-maker'}
              onOpen={() => {
                setSelectedIcon('playlist-maker');
                openPlaylistMaker();
              }}
            />
            <AeroDesktopIcon
              label="Music Sources"
              iconSrc="/icons/music.svg"
              selected={selectedIcon === 'sources'}
              onOpen={() => {
                setSelectedIcon('sources');
                focusWindow('sources');
              }}
            />
            <AeroDesktopIcon
              label="Grid & Color Sort"
              iconSrc="/icons/graphics.svg"
              selected={selectedIcon === 'controls'}
              onOpen={() => {
                setSelectedIcon('controls');
                focusWindow('controls');
              }}
            />
            <AeroDesktopIcon
              label="Collage Studio"
              iconSrc="/icons/collage.svg"
              selected={selectedIcon === 'studio'}
              onOpen={() => {
                setSelectedIcon('studio');
                focusWindow('studio');
              }}
            />
            <AeroDesktopIcon
              label="Track Inspector"
              iconSrc="/icons/tracks.svg"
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
              tracks={wb.tracks}
              deduplicate={wb.deduplicate}
              onChangeDeduplicate={wb.setDeduplicate}
              isImporting={wb.isImporting}
              importError={wb.importError}
              statusMessage={wb.statusMessage}
              analysisProgress={wb.analysisProgress}
              searchResults={wb.searchResults}
              isSearching={wb.isSearching}
              onImportUrls={async (raw) => {
                ensureStudioVisible();
                await wb.importFromUrls(raw);
              }}
              onImportLikedSongs={async (raw, label) => {
                ensureStudioVisible();
                await wb.importLikedSongsDump(raw, label);
              }}
              onSearchSongs={wb.searchTracks}
              onAddSearchHit={async (hit) => {
                ensureStudioVisible();
                return wb.addSearchHit(hit);
              }}
              onRemoveSource={wb.removeSource}
              onRemoveTrack={wb.removeTrack}
              onClearAll={wb.clearAllTracks}
              desktopMode={desktopMode}
              rect={windows.sources.rect}
              zIndex={windows.sources.zIndex}
              isActive={activeId === 'sources'}
              isMinimized={windows.sources.isMinimized}
              isMaximized={windows.sources.isMaximized}
              onFocus={() => focusWindow('sources')}
              onMove={(x, y) => moveWindow('sources', x, y)}
              onSetRect={(r) => setWindowRect('sources', r)}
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
              onSetRect={(r) => setWindowRect('controls', r)}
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
              onUpdateConfig={wb.updateConfig}
              onExport={wb.exportCollage}
              onSwapCells={wb.swapCollageCells}
              onImportExample={wb.importFromUrls}
              onOpenPaletteDrawer={() => focusWindow('tracks')}
              onClearAll={wb.clearAllTracks}
              desktopMode={desktopMode}
              rect={windows.studio.rect}
              zIndex={windows.studio.zIndex}
              isActive={activeId === 'studio'}
              isMinimized={windows.studio.isMinimized}
              isMaximized={windows.studio.isMaximized}
              onFocus={() => focusWindow('studio')}
              onMove={(x, y) => moveWindow('studio', x, y)}
              onSetRect={(r) => setWindowRect('studio', r)}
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
              onSetRect={(r) => setWindowRect('tracks', r)}
              onMinimize={() => minimizeWindow('tracks')}
              onToggleMaximize={() => toggleMaximizeWindow('tracks')}
            />
          )}

          {windows.ad.isOpen && (
            <AeroAdWindow
              desktopMode={desktopMode}
              rect={windows.ad.rect}
              zIndex={windows.ad.zIndex}
              isActive={activeId === 'ad'}
              isMinimized={windows.ad.isMinimized}
              isMaximized={windows.ad.isMaximized}
              onFocus={() => focusWindow('ad')}
              onMove={(x, y) => moveWindow('ad', x, y)}
              onSetRect={(r) => setWindowRect('ad', r)}
              onMinimize={() => minimizeWindow('ad')}
              onToggleMaximize={() => toggleMaximizeWindow('ad')}
            />
          )}
        </main>

        <AeroTaskbar
          windows={taskbarWindows}
          onClickWindow={handleTaskbarWindowClick}
          onOpenAllPlaylistMaker={openPlaylistMaker}
          onTileWindows={handleTileWindows}
          onLockScreen={() => setLoggedIn(false)}
          theme={wb.aeroTheme}
          onChangeTheme={wb.setAeroTheme}
          sharpCorners={sharpCorners}
          onToggleCorners={() => {
            const nextSharp = !sharpCorners;
            setSharpCorners(nextSharp);
            wb.updateConfig({ cornerRadiusPx: nextSharp ? 0 : 6 });
          }}
        />
      </div>
    </TooltipProvider>
  );
}
