'use client';

import * as React from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FolderOpen,
  Heart,
  Link2,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { SearchTrackHit } from '@/application/ports/IMusicSourceGateway';
import type { MusicSource, Track } from '@/domain/entities/Track';
import { EXAMPLE_PLAYLIST_URL } from '../hooks/useColorifyWorkbench';
import {
  AeroProgressBar,
  AeroWindow,
  Button,
  Input,
  ScrollArea,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type DesktopWindowRect,
} from '@/shared';

// Auto-scrolls YouTube Music Liked Songs, extracts real HTTPS covers, and downloads colorify-liked-songs.json
const YTM_LIKED_EXTRACTOR_SCRIPT = `(async () => {
  const map = new Map();
  const getVid = (r) => {
    const links = [...r.querySelectorAll('a[href*="watch"]')];
    for (const a of links) {
      try {
        const v = new URL(a.href, location.origin).searchParams.get('v');
        if (v) return v;
      } catch {}
    }
    return r.data?.playlistItemData?.videoId || r.__data?.data?.playlistItemData?.videoId || null;
  };
  const getCover = (r) => {
    const poly = r.data?.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails || r.__data?.data?.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails;
    if (Array.isArray(poly) && poly.length) {
      const u = poly[poly.length - 1]?.url || '';
      if (u.startsWith('https://')) return u;
    }
    const imgs = [...r.querySelectorAll('img')];
    for (const img of imgs) {
      const s = img.getAttribute('src') || img.src || '';
      if (s.startsWith('https://')) return s;
    }
    return '';
  };
  const collect = () => {
    for (const r of document.querySelectorAll('ytmusic-responsive-list-item-renderer')) {
      const videoId = getVid(r);
      if (!videoId) continue;
      const titleEl = r.querySelector('.title-column yt-formatted-string, yt-formatted-string.title, a[href*="watch"]');
      const artistEl = r.querySelector('.secondary-flex-columns yt-formatted-string');
      const title = titleEl?.textContent?.trim() || '';
      const artist = artistEl?.textContent?.trim() || '';
      const coverUrl = getCover(r);
      const prev = map.get(videoId);
      if (!prev || (!prev.coverUrl && coverUrl)) {
        map.set(videoId, { videoId, title, artist, coverUrl });
      }
    }
  };
  const scrollers = [document.scrollingElement, document.documentElement, document.querySelector('ytmusic-app-layout'), document.querySelector('#contents')].filter(Boolean);
  let stale = 0, lastSize = 0;
  for (let i = 0; i < 200 && stale < 8; i++) {
    collect();
    if (map.size === lastSize) stale++; else { stale = 0; lastSize = map.size; }
    const hasMore = Boolean(document.querySelector('ytmusic-continuation-item-renderer, tp-yt-paper-spinner[active]'));
    for (const el of scrollers) { try { el.scrollTop = el.scrollHeight; } catch {} }
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise(res => setTimeout(res, hasMore ? 900 : 600));
  }
  collect();
  const tracks = [...map.values()];
  const json = JSON.stringify(tracks, null, 2);
  window.__colorifyLiked = json;
  try { if (typeof copy === 'function') copy(json); } catch {}
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  a.download = 'colorify-liked-songs.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  console.log('Colorify: Exported ' + tracks.length + ' Liked Songs -> colorify-liked-songs.json');
})();`;

interface SourceImporterPanelProps {
  sources: MusicSource[];
  tracks: Track[];
  deduplicate: boolean;
  onChangeDeduplicate: (val: boolean) => void;
  isImporting: boolean;
  importError: string | null;
  statusMessage: string | null;
  analysisProgress: { completed: number; total: number } | null;
  searchResults: SearchTrackHit[];
  isSearching: boolean;
  onImportUrls: (raw: string) => Promise<void>;
  onImportLikedSongs: (raw: string, label?: string) => Promise<void>;
  onSearchSongs: (query: string) => Promise<void>;
  onAddSearchHit: (hit: SearchTrackHit) => Promise<boolean>;
  onRemoveSource: (sourceId: string) => void;
  onRemoveTrack: (trackId: string) => void;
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

export function SourceImporterPanel({
  sources,
  tracks,
  deduplicate,
  onChangeDeduplicate,
  isImporting,
  importError,
  statusMessage,
  analysisProgress,
  searchResults,
  isSearching,
  onImportUrls,
  onImportLikedSongs,
  onSearchSongs,
  onAddSearchHit,
  onRemoveSource,
  onRemoveTrack,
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
}: SourceImporterPanelProps) {
  const [urlText, setUrlText] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [likedText, setLikedText] = React.useState('');
  const [copiedScript, setCopiedScript] = React.useState(false);
  const [pickedExpanded, setPickedExpanded] = React.useState(true);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const pickedTracks = React.useMemo(
    () => tracks.filter((t) => t.sourceId.startsWith('search_')),
    [tracks]
  );

  const handleImportClick = async () => {
    const raw = urlText.trim();
    if (!raw) return;
    setUrlText('');
    await onImportUrls(raw);
  };

  const handleLoadExample = async () => {
    setUrlText('');
    await onImportUrls(EXAMPLE_PLAYLIST_URL);
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(YTM_LIKED_EXTRACTOR_SCRIPT);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      // ignore clipboard denial
    }
  };

  const handleCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setLikedText('');
    await onImportLikedSongs(text, file.name.replace(/\.(csv|txt|json)$/i, ''));
    e.target.value = '';
  };

  const pct = analysisProgress
    ? (analysisProgress.completed / Math.max(1, analysisProgress.total)) * 100
    : 0;

  return (
    <AeroWindow
      title="YouTube Music Sources"
      iconSrc="/icons/music.svg"
      desktopMode={desktopMode}
      rect={rect}
      minWidth={220}
      minHeight={160}
      zIndex={zIndex}
      isActive={isActive}
      isMinimized={isMinimized}
      isMaximized={isMaximized}
      onFocus={onFocus}
      onMove={onMove}
      onSetRect={onSetRect}
      onMinimize={onMinimize}
      onToggleMaximize={onToggleMaximize}
    >
      <Tabs defaultValue="playlists" className="w-full">
        <TabsList>
          <TabsTrigger value="playlists">
            <Link2 className="h-3 w-3" />
            URLs
          </TabsTrigger>
          <TabsTrigger value="songs">
            <Search className="h-3 w-3" />
            Search
          </TabsTrigger>
          <TabsTrigger value="liked">
            <Heart className="h-3 w-3" />
            Liked
          </TabsTrigger>
        </TabsList>

        <TabsContent value="playlists" className="space-y-2">
          <p className="text-[11px] leading-snug text-slate-700">
            Paste public or unlisted playlist URLs or song links (one per line).
          </p>
          <textarea
            value={urlText}
            onChange={(e) => setUrlText(e.target.value)}
            rows={2}
            placeholder={
              'https://music.youtube.com/playlist?list=PL...\nhttps://music.youtube.com/watch?v=...'
            }
            className="aero-input w-full resize-none p-1.5 text-xs leading-snug"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              disabled={isImporting || !urlText.trim()}
              onClick={handleImportClick}
            >
              {isImporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {isImporting ? 'Fetching...' : 'Import'}
            </Button>
            <Button
              variant="aero"
              size="sm"
              disabled={isImporting}
              onClick={handleLoadExample}
              title="Load SHED A TEAR example playlist (88 tracks)"
            >
              <FolderOpen className="h-3.5 w-3.5 text-slate-700" />
              Example (88)
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="songs" className="space-y-2">
          <form
            className="flex gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              void onSearchSongs(searchQuery);
            }}
          >
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search song or artist..."
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSearching || !searchQuery.trim()}
            >
              {isSearching ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Search className="h-3.5 w-3.5" />
              )}
            </Button>
          </form>

          {searchResults.length > 0 && (
            <ScrollArea className="h-36 border border-[#968092] bg-white p-1">
              <div className="space-y-1">
                {searchResults.map((hit) => (
                  <div
                    key={hit.videoId}
                    onClick={() => void onAddSearchHit(hit)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        void onAddSearchHit(hit);
                      }
                    }}
                    className="flex items-center gap-2 p-1 hover:bg-[#f6e3ef] cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={hit.coverUrl}
                      alt={hit.title}
                      className="h-8 w-8 shrink-0 border border-slate-400 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11px] font-semibold text-slate-900">
                        {hit.title}
                      </div>
                      <div className="truncate text-[10px] text-slate-600">
                        {hit.artist}
                      </div>
                    </div>
                    <Button
                      variant="aero"
                      size="sm"
                      className="h-6 px-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        void onAddSearchHit(hit);
                      }}
                    >
                      Add
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </TabsContent>

        <TabsContent value="liked" className="space-y-2">
          <div className="border border-[#b59eb0] bg-[#fcf7fa] p-1.5 text-[10.5px] leading-snug text-slate-700 space-y-1">
            <div>
              Open <code>music.youtube.com/playlist?list=LM</code>, paste the
              script in Console (type <code>allow pasting</code> if asked). It
              scrolls all songs and downloads <code>colorify-liked-songs.json</code>
              — then upload it via <strong>CSV / JSON</strong> below.
            </div>
            <button
              type="button"
              onClick={handleCopyScript}
              className="aero-btn inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] cursor-pointer"
            >
              {copiedScript ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              {copiedScript ? 'Copied Script!' : 'Copy YT Music Liked Script'}
            </button>
          </div>

          <textarea
            value={likedText}
            onChange={(e) => setLikedText(e.target.value)}
            rows={2}
            placeholder={'Paste valid JSON, Takeout CSV, YouTube URLs, or "Title - Artist"'}
            className="aero-input w-full resize-none p-1.5 text-xs leading-snug"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt,.json"
            className="hidden"
            onChange={handleCsvFile}
          />

          <div className="flex gap-1.5">
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              disabled={isImporting || !likedText.trim()}
              onClick={async () => {
                const raw = likedText.trim();
                if (!raw) return;
                setLikedText('');
                await onImportLikedSongs(raw, 'Liked Songs');
              }}
            >
              {isImporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Heart className="h-3.5 w-3.5" />
              )}
              Import Liked
            </Button>
            <Button
              variant="aero"
              size="sm"
              disabled={isImporting}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              CSV / JSON
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-2.5 flex items-center justify-between border-t border-[#d6c5d3] pt-2">
        <span className="text-[11px] text-slate-800">Skip duplicate songs</span>
        <Switch checked={deduplicate} onCheckedChange={onChangeDeduplicate} />
      </div>

      {analysisProgress && (
        <div className="mt-2">
          <AeroProgressBar
            value={pct}
            label={`Analyzing cover colors (${analysisProgress.completed}/${analysisProgress.total})`}
          />
        </div>
      )}

      {importError && (
        <div className="mt-2 border border-red-400 bg-[#fff5f5] px-2 py-1 text-[11px] text-red-900">
          {importError}
        </div>
      )}
      {statusMessage && !importError && (
        <div className="mt-2 border border-[#b59eb0] bg-white px-2 py-1 text-[11px] text-slate-800">
          {statusMessage}
        </div>
      )}

      {(sources.length > 0 || tracks.length > 0 || isImporting || analysisProgress) && (
        <div className="mt-2.5 space-y-1 border-t border-[#d6c5d3] pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-800">
              Loaded Sources ({sources.length})
            </span>
            <button
              type="button"
              onClick={onClearAll}
              className="text-[10.5px] font-medium text-red-800 underline hover:text-red-600 cursor-pointer"
            >
              Force Clear All
            </button>
          </div>

          <div className="max-h-36 space-y-1 overflow-y-auto">
            {sources.map((src) => {
              const isPickedGroup = src.id === 'picked_songs_group';
              return (
                <div
                  key={src.id}
                  className="border border-[#cbb7c7] bg-white text-[11px]"
                >
                  <div className="flex items-center justify-between gap-2 px-2 py-1">
                    {isPickedGroup ? (
                      <button
                        type="button"
                        onClick={() => setPickedExpanded((e) => !e)}
                        className="flex min-w-0 flex-1 items-center gap-1 text-left cursor-pointer"
                      >
                        {pickedExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900">
                            {src.title}
                          </div>
                          <div className="text-[10px] text-slate-600">
                            {pickedTracks.length} track
                            {pickedTracks.length === 1 ? '' : 's'}
                          </div>
                        </div>
                      </button>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold text-slate-900">
                          {src.title}
                        </div>
                        <div className="text-[10px] text-slate-600">
                          {src.trackCount} track{src.trackCount === 1 ? '' : 's'}
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemoveSource(src.id)}
                      title="Remove source"
                      className="p-0.5 text-slate-500 hover:bg-rose-100 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Expanded individual searched / picked songs */}
                  {isPickedGroup && pickedExpanded && pickedTracks.length > 0 && (
                    <div className="divide-y divide-[#eee3ec] border-t border-[#e0d2de] bg-[#fcf8fb]">
                      {pickedTracks.map((pt) => (
                        <div
                          key={pt.id}
                          className="flex items-center gap-1.5 px-2 py-1"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={pt.coverUrl}
                            alt=""
                            className="h-6 w-6 shrink-0 border border-slate-300 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[10.5px] font-medium text-slate-900">
                              {pt.title}
                            </div>
                            <div className="truncate text-[9.5px] text-slate-600">
                              {pt.artist}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveTrack(pt.id)}
                            title="Remove song"
                            className="p-0.5 text-slate-400 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </AeroWindow>
  );
}
