'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ExportOptions } from '@/application/ports/ICollageExporter';
import type { SearchTrackHit } from '@/application/ports/IMusicSourceGateway';
import { AnalyzeTrackColorsUseCase } from '@/application/use-cases/AnalyzeTrackColorsUseCase';
import { BuildCollageUseCase } from '@/application/use-cases/BuildCollageUseCase';
import { ImportMusicSourceUseCase } from '@/application/use-cases/ImportMusicSourceUseCase';
import {
  DEFAULT_COLLAGE_CONFIG,
  type CollageConfig,
  type CollageGrid,
} from '@/domain/entities/Collage';
import type { MusicSource, Track } from '@/domain/entities/Track';
import { CanvasColorExtractor } from '@/infrastructure/color/CanvasColorExtractor';
import { CanvasCollageExporter } from '@/infrastructure/export/CanvasCollageExporter';
import { ClientMusicGateway } from '@/infrastructure/youtube-music/ClientMusicGateway';
import type { AeroThemeId } from '@/shared';

export const EXAMPLE_PLAYLIST_URL =
  'https://music.youtube.com/playlist?list=PLWDGpLxn4FBY&si=_Mnm1q-4HAeAT1AH&drli=1';

export function useColorifyWorkbench() {
  const services = useMemo(() => {
    const gateway = new ClientMusicGateway();
    const extractor = new CanvasColorExtractor();
    const exporter = new CanvasCollageExporter();
    return {
      gateway,
      exporter,
      importer: new ImportMusicSourceUseCase(gateway),
      analyzer: new AnalyzeTrackColorsUseCase(extractor),
      builder: new BuildCollageUseCase(),
    };
  }, []);

  const [sources, setSources] = useState<MusicSource[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const tracksRef = useRef<Track[]>([]);
  useEffect(() => {
    tracksRef.current = tracks;
  }, [tracks]);

  // Incremented on Force Clear so in-flight imports/analyses can never resurrect stale tiles
  const sessionEpochRef = useRef(0);

  const [config, setConfig] = useState<CollageConfig>(DEFAULT_COLLAGE_CONFIG);
  const [customOrderIds, setCustomOrderIds] = useState<string[]>([]);
  const [deduplicate, setDeduplicate] = useState(true);

  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState<{
    completed: number;
    total: number;
  } | null>(null);

  const [searchResults, setSearchResults] = useState<SearchTrackHit[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [aeroTheme, setAeroTheme] = useState<AeroThemeId>('bubbles');

  // Auto-dismiss status messages ("Imported X songs") after 5 seconds
  useEffect(() => {
    if (!statusMessage) return;
    const timer = setTimeout(() => {
      setStatusMessage(null);
    }, 5000);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  const analyzePendingTracks = useCallback(
    async (tracksToAnalyze: Track[], epoch: number) => {
      const pending = tracksToAnalyze.filter((t) => !t.colorProfile);
      if (pending.length === 0) return;

      setAnalysisProgress({ completed: 0, total: pending.length });
      try {
        const analyzed = await services.analyzer.execute(
          pending,
          ({ completed, total }) => {
            if (sessionEpochRef.current === epoch) {
              setAnalysisProgress({ completed, total });
            }
          },
          6
        );
        if (sessionEpochRef.current !== epoch) return;
        const byId = new Map(analyzed.map((t) => [t.id, t]));
        setTracks((prev) =>
          prev.map((t) => {
            const updated = byId.get(t.id);
            return updated?.colorProfile ? updated : t;
          })
        );
      } finally {
        if (sessionEpochRef.current === epoch) {
          setAnalysisProgress(null);
        }
      }
    },
    [services]
  );

  const importFromUrls = useCallback(
    async (rawInput: string) => {
      const lines = rawInput
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length === 0) {
        setImportError('Paste at least one YouTube Music playlist or song URL.');
        return;
      }

      const epoch = sessionEpochRef.current;
      setIsImporting(true);
      setImportError(null);
      setStatusMessage(null);

      try {
        let workingTracks = [...tracksRef.current];
        const addedSources: MusicSource[] = [];
        const newlyAddedTracks: Track[] = [];
        let totalAdded = 0;
        let totalSkipped = 0;

        for (const line of lines) {
          const batch = await services.importer.importUrlOrInput(line);
          if (sessionEpochRef.current !== epoch) return;
          const merged = services.importer.mergeIntoCollection(
            workingTracks,
            batch,
            deduplicate
          );
          const prevLen = workingTracks.length;
          workingTracks = merged.tracks;
          newlyAddedTracks.push(...workingTracks.slice(prevLen));
          addedSources.push(merged.source);
          totalAdded += merged.addedCount;
          totalSkipped += merged.skippedDuplicateCount;
        }

        if (sessionEpochRef.current !== epoch) return;
        tracksRef.current = workingTracks;
        setSources((prev) => [...prev, ...addedSources]);
        setTracks(workingTracks);
        setStatusMessage(
          `Imported ${totalAdded} song${totalAdded === 1 ? '' : 's'}${
            totalSkipped > 0
              ? ` (${totalSkipped} duplicate${totalSkipped === 1 ? '' : 's'} skipped)`
              : ''
          }.`
        );
        await analyzePendingTracks(newlyAddedTracks, epoch);
      } catch (err) {
        if (sessionEpochRef.current !== epoch) return;
        setImportError(
          err instanceof Error ? err.message : 'Failed to import YouTube Music link.'
        );
      } finally {
        if (sessionEpochRef.current === epoch) {
          setIsImporting(false);
        }
      }
    },
    [deduplicate, services, analyzePendingTracks]
  );

  const importLikedSongsDump = useCallback(
    async (rawText: string, label?: string) => {
      const epoch = sessionEpochRef.current;
      setIsImporting(true);
      setImportError(null);
      setStatusMessage(null);

      try {
        const batch = await services.importer.importLikedSongsDump(
          rawText,
          label || 'Liked Songs'
        );
        if (sessionEpochRef.current !== epoch) return;
        const current = tracksRef.current;
        const merged = services.importer.mergeIntoCollection(
          current,
          batch,
          deduplicate
        );
        const newlyAdded = merged.tracks.slice(current.length);
        tracksRef.current = merged.tracks;
        setSources((prev) => [...prev, merged.source]);
        setTracks(merged.tracks);
        setStatusMessage(
          `Imported ${merged.addedCount} liked song${merged.addedCount === 1 ? '' : 's'}${
            merged.skippedDuplicateCount > 0
              ? ` (${merged.skippedDuplicateCount} duplicate${merged.skippedDuplicateCount === 1 ? '' : 's'} skipped)`
              : ''
          }.`
        );
        await analyzePendingTracks(newlyAdded, epoch);
      } catch (err) {
        if (sessionEpochRef.current !== epoch) return;
        setImportError(
          err instanceof Error ? err.message : 'Failed to import Liked Songs.'
        );
      } finally {
        if (sessionEpochRef.current === epoch) {
          setIsImporting(false);
        }
      }
    },
    [deduplicate, services, analyzePendingTracks]
  );

  const searchTracks = useCallback(
    async (query: string) => {
      const q = query.trim();
      if (!q) {
        setSearchResults([]);
        return;
      }
      setIsSearching(true);
      setImportError(null);
      try {
        const hits = await services.gateway.searchSongs(q, 10);
        setSearchResults(hits);
      } catch (err) {
        setImportError(err instanceof Error ? err.message : 'Search failed.');
      } finally {
        setIsSearching(false);
      }
    },
    [services]
  );

  const addSearchHit = useCallback(
    async (hit: SearchTrackHit): Promise<boolean> => {
      const epoch = sessionEpochRef.current;
      const sourceId = `search_${hit.videoId}_${Date.now()}`;
      const track: Track = {
        id: `${sourceId}::${hit.videoId}`,
        videoId: hit.videoId,
        title: hit.title,
        artist: hit.artist,
        album: hit.album,
        duration: hit.duration,
        coverUrl: hit.coverUrl,
        highResCoverUrl: hit.highResCoverUrl,
        sourceId,
        sourceTitle: 'Picked Song',
        included: true,
      };

      const current = tracksRef.current;
      const merged = services.importer.mergeIntoCollection(
        current,
        {
          source: {
            id: sourceId,
            type: 'search',
            title: hit.title,
            subtitle: hit.artist,
            trackCount: 1,
            importedAt: new Date().toISOString(),
          },
          tracks: [track],
        },
        deduplicate
      );

      if (merged.addedCount === 0) {
        setStatusMessage(`"${hit.title}" is already in your collage.`);
        return false;
      }

      tracksRef.current = merged.tracks;
      setTracks(merged.tracks);

      // Ensure a single expandable "Picked Songs" group source exists, or track each individually
      setSources((prev) => {
        const existingSearch = prev.find((s) => s.type === 'search');
        if (existingSearch) {
          return prev.map((s) =>
            s.id === existingSearch.id
              ? { ...s, trackCount: s.trackCount + 1 }
              : s
          );
        }
        return [
          ...prev,
          {
            id: 'picked_songs_group',
            type: 'search',
            title: 'Picked Songs',
            trackCount: 1,
            importedAt: new Date().toISOString(),
          },
        ];
      });
      setStatusMessage(`Added "${hit.title}" by ${hit.artist}.`);
      await analyzePendingTracks([track], epoch);
      return true;
    },
    [deduplicate, services, analyzePendingTracks]
  );

  const removeSource = useCallback((sourceId: string) => {
    setSources((prev) => prev.filter((s) => s.id !== sourceId));
    setTracks((prev) => {
      if (sourceId === 'picked_songs_group') {
        return prev.filter((t) => !t.sourceId.startsWith('search_'));
      }
      return prev.filter((t) => t.sourceId !== sourceId && !t.id.startsWith(sourceId));
    });
  }, []);

  const clearAllTracks = useCallback(() => {
    sessionEpochRef.current += 1;
    tracksRef.current = [];
    setSources([]);
    setTracks([]);
    setCustomOrderIds([]);
    setSearchResults([]);
    setIsImporting(false);
    setIsSearching(false);
    setAnalysisProgress(null);
    setImportError(null);
    setStatusMessage(null);
  }, []);

  const toggleTrackIncluded = useCallback((trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, included: !t.included } : t))
    );
  }, []);

  const removeTrack = useCallback((trackId: string) => {
    setTracks((prev) => {
      const target = prev.find((t) => t.id === trackId);
      const next = prev.filter((t) => t.id !== trackId);
      if (target && target.sourceId.startsWith('search_')) {
        const remainingSearch = next.filter((t) =>
          t.sourceId.startsWith('search_')
        ).length;
        setSources((sPrev) =>
          remainingSearch === 0
            ? sPrev.filter((s) => s.id !== 'picked_songs_group')
            : sPrev.map((s) =>
                s.id === 'picked_songs_group'
                  ? { ...s, trackCount: remainingSearch }
                  : s
              )
        );
      }
      return next;
    });
    setCustomOrderIds((prev) => prev.filter((id) => id !== trackId));
  }, []);

  const grid: CollageGrid = useMemo(() => {
    return services.builder.execute(tracks, config, customOrderIds);
  }, [services, tracks, config, customOrderIds]);

  const updateConfig = useCallback(
    (patch: Partial<CollageConfig>) => {
      if (patch.sortMode === 'custom' && config.sortMode !== 'custom') {
        const currentIds = grid.cells
          .map((c) => c.track?.id)
          .filter((id): id is string => Boolean(id));
        if (currentIds.length > 0) {
          setCustomOrderIds(currentIds);
        }
      }
      setConfig((prev) => ({ ...prev, ...patch }));
    },
    [config.sortMode, grid.cells]
  );

  const swapCollageCells = useCallback(
    (fromIndex: number, toIndex: number) => {
      const nextIds = services.builder.swapCells(grid, fromIndex, toIndex);
      setCustomOrderIds(nextIds);
      if (config.sortMode !== 'custom') {
        setConfig((prev) => ({ ...prev, sortMode: 'custom' }));
      }
    },
    [services, grid, config.sortMode]
  );

  const shuffleCustomOrder = useCallback(() => {
    const ids = tracks.filter((t) => t.included).map((t) => t.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setCustomOrderIds(ids);
    setConfig((prev) => ({ ...prev, sortMode: 'custom' }));
  }, [tracks]);

  const exportCollage = useCallback(
    async (options: ExportOptions) => {
      if (grid.usedTracksCount === 0) return;
      setIsExporting(true);
      try {
        await services.exporter.downloadCollage(grid, config, options);
      } finally {
        setIsExporting(false);
      }
    },
    [services, grid, config]
  );

  const spectrumHexes = useMemo(() => {
    const hexes = grid.cells
      .map((c) => c.track?.colorProfile?.dominantHex)
      .filter((h): h is string => Boolean(h));
    if (hexes.length <= 36) return hexes;
    const step = hexes.length / 36;
    return Array.from({ length: 36 }, (_, i) => hexes[Math.floor(i * step)]);
  }, [grid.cells]);

  return {
    sources,
    tracks,
    grid,
    config,
    deduplicate,
    setDeduplicate,
    isImporting,
    importError,
    statusMessage,
    analysisProgress,
    searchResults,
    isSearching,
    isExporting,
    aeroTheme,
    setAeroTheme,
    spectrumHexes,
    importFromUrls,
    importLikedSongsDump,
    searchTracks,
    addSearchHit,
    removeSource,
    clearAllTracks,
    toggleTrackIncluded,
    removeTrack,
    updateConfig,
    swapCollageCells,
    shuffleCustomOrder,
    exportCollage,
  };
}
