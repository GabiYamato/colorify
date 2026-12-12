'use client';

import * as React from 'react';
import {
  Heart,
  Link2,
  ListMusic,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { SearchTrackHit } from '@/application/ports/IMusicSourceGateway';
import type { MusicSource } from '@/domain/entities/Track';
import { EXAMPLE_PLAYLIST_URL } from '../hooks/useColorifyWorkbench';
import {
  AeroProgressBar,
  AeroWindow,
  Badge,
  Button,
  Input,
  ScrollArea,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared';

interface SourceImporterPanelProps {
  sources: MusicSource[];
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
  onAddSearchHit: (hit: SearchTrackHit) => Promise<void>;
  onRemoveSource: (sourceId: string) => void;
  onClearAll: () => void;
}

export function SourceImporterPanel({
  sources,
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
  onClearAll,
}: SourceImporterPanelProps) {
  const [urlText, setUrlText] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [likedText, setLikedText] = React.useState('');
  const [collapsed, setCollapsed] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleLoadExample = async () => {
    setUrlText(EXAMPLE_PLAYLIST_URL);
    await onImportUrls(EXAMPLE_PLAYLIST_URL);
  };

  const handleCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setLikedText(text);
    await onImportLikedSongs(text, file.name.replace(/\.(csv|txt)$/i, ''));
    e.target.value = '';
  };

  const pct = analysisProgress
    ? (analysisProgress.completed / Math.max(1, analysisProgress.total)) * 100
    : 0;

  return (
    <AeroWindow
      title="1. YouTube Music Sources"
      icon={<ListMusic className="h-3.5 w-3.5" />}
      badge={
        sources.length > 0 ? (
          <Badge variant="blue">{sources.length} active</Badge>
        ) : undefined
      }
      collapsed={collapsed}
      onToggleCollapse={() => setCollapsed((c) => !c)}
    >
      <Tabs defaultValue="playlists" className="w-full">
        <TabsList>
          <TabsTrigger value="playlists">
            <Link2 className="h-3 w-3" />
            Playlists
          </TabsTrigger>
          <TabsTrigger value="songs">
            <Search className="h-3 w-3" />
            Songs
          </TabsTrigger>
          <TabsTrigger value="liked">
            <Heart className="h-3 w-3" />
            Liked
          </TabsTrigger>
        </TabsList>

        {/* PLAYLISTS (SINGLE OR MULTIPLE) */}
        <TabsContent value="playlists" className="space-y-2.5">
          <p className="text-[11px] leading-relaxed text-slate-600">
            Paste one or multiple YouTube Music playlist URLs (one per line) to merge
            their album covers.
          </p>
          <textarea
            value={urlText}
            onChange={(e) => setUrlText(e.target.value)}
            rows={3}
            placeholder={
              'https://music.youtube.com/playlist?list=PL...\nhttps://music.youtube.com/watch?v=...'
            }
            className="aero-input w-full resize-none rounded-[5px] p-2 text-xs leading-snug"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              disabled={isImporting || !urlText.trim()}
              onClick={() => onImportUrls(urlText)}
            >
              {isImporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {isImporting ? 'Fetching Covers...' : 'Import Playlist(s)'}
            </Button>
            <Button
              variant="aero"
              size="sm"
              disabled={isImporting}
              onClick={handleLoadExample}
              title="Test with SHED A TEAR (88 tracks)"
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-600" />
              Demo (88)
            </Button>
          </div>
        </TabsContent>

        {/* SEARCH OR ADD INDIVIDUAL SONGS */}
        <TabsContent value="songs" className="space-y-2.5">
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
              placeholder="Search song or artist on YT Music..."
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
            <ScrollArea className="h-44 rounded-[5px] border border-sky-900/20 bg-white/75 p-1.5">
              <div className="space-y-1">
                {searchResults.map((hit) => (
                  <div
                    key={hit.videoId}
                    className="flex items-center gap-2 rounded-[4px] p-1 hover:bg-sky-100/75 transition-colors"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={hit.coverUrl}
                      alt={hit.title}
                      className="h-9 w-9 shrink-0 rounded-[3px] border border-slate-300 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11.5px] font-semibold text-slate-900">
                        {hit.title}
                      </div>
                      <div className="truncate text-[10.5px] text-slate-600">
                        {hit.artist}
                        {hit.duration ? ` • ${hit.duration}` : ''}
                      </div>
                    </div>
                    <Button
                      variant="aero"
                      size="sm"
                      className="h-7 px-2"
                      onClick={() => onAddSearchHit(hit)}
                    >
                      <Plus className="h-3 w-3" />
                      Add
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </TabsContent>

        {/* LIKED SONGS */}
        <TabsContent value="liked" className="space-y-2.5">
          <div className="rounded-[5px] border border-sky-700/25 bg-sky-50/85 p-2 text-[10.5px] leading-relaxed text-slate-700">
            <strong className="text-[#0c3c75]">Tip:</strong> YouTube Music keeps{' '}
            <em>Liked Songs</em> private. Either upload a Google Takeout{' '}
            <code className="rounded bg-white px-1 py-0.5 text-[10px]">
              liked-music.csv
            </code>
            , paste track names/URLs below, or in YT Music select your Liked Songs →{' '}
            <strong>Save to Unlisted Playlist</strong> and paste the link in the
            Playlists tab.
          </div>

          <textarea
            value={likedText}
            onChange={(e) => setLikedText(e.target.value)}
            rows={3}
            placeholder={
              'Paste CSV, song URLs, or lines like:\nDandelions - Ruth B.\nMidnight City - M83'
            }
            className="aero-input w-full resize-none rounded-[5px] p-2 text-xs leading-snug"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt"
            className="hidden"
            onChange={handleCsvFile}
          />

          <div className="flex gap-1.5">
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              disabled={isImporting || !likedText.trim()}
              onClick={() => onImportLikedSongs(likedText, 'Liked Songs')}
            >
              {isImporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Heart className="h-3.5 w-3.5" />
              )}
              Resolve Tracks
            </Button>
            <Button
              variant="aero"
              size="sm"
              disabled={isImporting}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              CSV
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* Deduplicate option */}
      <div className="mt-3 flex items-center justify-between border-t border-sky-900/15 pt-2.5">
        <span className="text-[11px] font-medium text-slate-700">
          Skip duplicate songs across sources
        </span>
        <Switch checked={deduplicate} onCheckedChange={onChangeDeduplicate} />
      </div>

      {/* Color analysis progress */}
      {analysisProgress && (
        <div className="mt-2.5">
          <AeroProgressBar
            value={pct}
            label={`Analyzing cover colors (${analysisProgress.completed}/${analysisProgress.total})`}
          />
        </div>
      )}

      {/* Status / Error feedback */}
      {importError && (
        <div className="mt-2.5 rounded-[5px] border border-red-400/70 bg-red-50/90 px-2.5 py-1.5 text-[11px] font-medium text-red-800">
          {importError}
        </div>
      )}
      {statusMessage && !importError && (
        <div className="mt-2.5 rounded-[5px] border border-emerald-500/45 bg-emerald-50/85 px-2.5 py-1.5 text-[11px] font-medium text-emerald-900">
          {statusMessage}
        </div>
      )}

      {/* Loaded sources list */}
      {sources.length > 0 && (
        <div className="mt-3 space-y-1.5 border-t border-sky-900/15 pt-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-700">
              Loaded Sources
            </span>
            <button
              type="button"
              onClick={onClearAll}
              className="text-[10.5px] font-medium text-red-700 hover:underline cursor-pointer"
            >
              Clear all
            </button>
          </div>
          <div className="max-h-28 space-y-1 overflow-y-auto pr-0.5">
            {sources.map((src) => (
              <div
                key={src.id}
                className="flex items-center justify-between gap-2 rounded-[4px] border border-sky-900/15 bg-white/70 px-2 py-1 text-[11px]"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-slate-800">
                    {src.title}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {src.trackCount} track{src.trackCount === 1 ? '' : 's'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveSource(src.id)}
                  title="Remove source"
                  className="rounded p-1 text-slate-500 hover:bg-red-100 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </AeroWindow>
  );
}
