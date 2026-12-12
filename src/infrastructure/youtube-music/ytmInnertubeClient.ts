import { resizeYtmThumbnail } from './ytmUrlParser';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface InnertubeConfig {
  apiKey: string;
  clientVersion: string;
  fetchedAt: number;
}

let cachedConfig: InnertubeConfig | null = null;
const CONFIG_TTL_MS = 1000 * 60 * 30;

async function getInnertubeConfig(): Promise<InnertubeConfig> {
  if (cachedConfig && Date.now() - cachedConfig.fetchedAt < CONFIG_TTL_MS) {
    return cachedConfig;
  }

  const res = await fetch('https://music.youtube.com/', {
    headers: {
      'User-Agent': USER_AGENT,
      'Accept-Language': 'en-US,en;q=0.9',
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Failed to reach YouTube Music (${res.status}).`);
  }

  const html = await res.text();
  const apiKey = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/)?.[1];
  const clientVersion =
    html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/)?.[1] || '1.20261208.11.00';

  if (!apiKey) {
    throw new Error('Could not extract YouTube Music Innertube API key.');
  }

  cachedConfig = { apiKey, clientVersion, fetchedAt: Date.now() };
  return cachedConfig;
}

async function postInnertube<T>(endpoint: string, body: Record<string, unknown>): Promise<T> {
  const cfg = await getInnertubeConfig();
  const res = await fetch(
    `https://music.youtube.com/youtubei/v1/${endpoint}?key=${encodeURIComponent(cfg.apiKey)}&prettyPrint=false`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': USER_AGENT,
        Origin: 'https://music.youtube.com',
        Referer: 'https://music.youtube.com/',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: 'WEB_REMIX',
            clientVersion: cfg.clientVersion,
            hl: 'en',
            gl: 'US',
          },
        },
        ...body,
      }),
      cache: 'no-store',
    }
  );

  if (!res.ok) {
    throw new Error(`YouTube Music API error (${res.status}) on ${endpoint}.`);
  }

  return (await res.json()) as T;
}

export interface YtmParsedTrack {
  videoId: string;
  title: string;
  artist: string;
  album?: string;
  duration?: string;
  coverUrl: string;
  highResCoverUrl: string;
}

export interface YtmParsedPlaylist {
  playlistId: string;
  title: string;
  subtitle?: string;
  tracks: YtmParsedTrack[];
}

interface TextRun {
  text?: string;
  navigationEndpoint?: {
    watchEndpoint?: { videoId?: string };
    browseEndpoint?: {
      browseEndpointContextSupportedConfigs?: {
        browseEndpointContextMusicConfig?: { pageType?: string };
      };
    };
  };
}

interface YtmThumbnail {
  url?: string;
  width?: number;
  height?: number;
}

interface ResponsiveListItem {
  flexColumns?: Array<{
    musicResponsiveListItemFlexColumnRenderer?: {
      text?: { runs?: TextRun[] };
    };
  }>;
  fixedColumns?: Array<{
    musicResponsiveListItemFixedColumnRenderer?: {
      text?: { runs?: TextRun[] };
    };
  }>;
  thumbnail?: {
    musicThumbnailRenderer?: {
      thumbnail?: { thumbnails?: YtmThumbnail[] };
    };
  };
  overlay?: {
    musicItemThumbnailOverlayRenderer?: {
      content?: {
        musicPlayButtonRenderer?: {
          playNavigationEndpoint?: {
            watchEndpoint?: { videoId?: string };
          };
        };
      };
    };
  };
  playlistItemData?: {
    videoId?: string;
  };
}

function joinRuns(runs?: TextRun[]): string {
  if (!runs || runs.length === 0) return '';
  return runs.map((r) => r.text ?? '').join('').trim();
}

function pickThumbnailUrl(thumbnails?: YtmThumbnail[], videoId?: string): {
  coverUrl: string;
  highResCoverUrl: string;
} {
  const best = thumbnails?.[thumbnails.length - 1]?.url || thumbnails?.[0]?.url || '';
  if (!best && videoId) {
    const fallback = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    return { coverUrl: fallback, highResCoverUrl: fallback };
  }
  return {
    coverUrl: resizeYtmThumbnail(best, 226),
    highResCoverUrl: resizeYtmThumbnail(best, 544),
  };
}

function parseResponsiveItem(item: ResponsiveListItem): YtmParsedTrack | null {
  const videoId =
    item.playlistItemData?.videoId ||
    item.overlay?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer
      ?.playNavigationEndpoint?.watchEndpoint?.videoId ||
    item.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]
      ?.navigationEndpoint?.watchEndpoint?.videoId;

  if (!videoId) return null;

  const col0Runs = item.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs;
  const col1Runs = item.flexColumns?.[1]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs;
  const col2Runs = item.flexColumns?.[2]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs;
  const col3Runs = item.flexColumns?.[3]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs;
  const fixed0Runs =
    item.fixedColumns?.[0]?.musicResponsiveListItemFixedColumnRenderer?.text?.runs;

  const title = joinRuns(col0Runs) || 'Untitled Track';

  // In playlists, col1 is artist, col2 can be duration (e.g. "3:54") or album, col3 is album
  let artist = 'Unknown Artist';
  let album: string | undefined;
  let duration: string | undefined;

  if (col1Runs && col1Runs.length > 0) {
    // Search results pack "Song • Artist • Album • 3:45" or "Artist • Album • 3:45" into col1
    const rawCol1 = joinRuns(col1Runs);
    const parts = rawCol1.split(' • ').map((s) => s.trim()).filter(Boolean);
    if (parts.length > 1) {
      const maybeDur = parts[parts.length - 1];
      if (/^\d+:\d{2}(:\d{2})?$/.test(maybeDur)) {
        duration = maybeDur;
        parts.pop();
      }
      if (parts[0] === 'Song' || parts[0] === 'Video') {
        parts.shift();
      }
      artist = parts[0] || rawCol1;
      if (parts[1]) album = parts[1];
    } else {
      artist = rawCol1;
    }
  }

  const col2Text = joinRuns(col2Runs);
  if (col2Text) {
    if (/^\d+:\d{2}(:\d{2})?$/.test(col2Text)) {
      duration = duration || col2Text;
    } else if (!album) {
      album = col2Text;
    }
  }

  const col3Text = joinRuns(col3Runs);
  if (col3Text && !album) {
    album = col3Text;
  }

  const fixedText = joinRuns(fixed0Runs);
  if (fixedText && /^\d+:\d{2}(:\d{2})?$/.test(fixedText)) {
    duration = duration || fixedText;
  }

  const { coverUrl, highResCoverUrl } = pickThumbnailUrl(
    item.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails,
    videoId
  );

  return {
    videoId,
    title,
    artist,
    album,
    duration,
    coverUrl,
    highResCoverUrl,
  };
}

function collectNodes(root: unknown): {
  items: ResponsiveListItem[];
  continuations: string[];
  headerTitle?: string;
  headerSubtitle?: string;
} {
  const items: ResponsiveListItem[] = [];
  const continuations: string[] = [];
  let headerTitle: string | undefined;
  let headerSubtitle: string | undefined;

  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const el of node) walk(el);
      return;
    }

    const obj = node as Record<string, unknown>;
    if (obj.musicResponsiveListItemRenderer) {
      items.push(obj.musicResponsiveListItemRenderer as ResponsiveListItem);
    }

    if (obj.continuationItemRenderer) {
      const ci = obj.continuationItemRenderer as {
        continuationEndpoint?: { continuationCommand?: { token?: string } };
      };
      const tok = ci.continuationEndpoint?.continuationCommand?.token;
      if (tok) continuations.push(tok);
    }

    if (obj.nextContinuationData) {
      const ncd = obj.nextContinuationData as { continuation?: string };
      if (ncd.continuation) continuations.push(ncd.continuation);
    }

    const header = (obj.musicResponsiveHeaderRenderer || obj.musicDetailHeaderRenderer) as
      | {
          title?: { runs?: TextRun[] };
          subtitle?: { runs?: TextRun[] };
          secondSubtitle?: { runs?: TextRun[] };
        }
      | undefined;
    if (header && !headerTitle) {
      headerTitle = joinRuns(header.title?.runs);
      const s1 = joinRuns(header.subtitle?.runs);
      const s2 = joinRuns(header.secondSubtitle?.runs);
      headerSubtitle = [s1, s2].filter(Boolean).join(' • ');
    }

    for (const val of Object.values(obj)) {
      walk(val);
    }
  };

  walk(root);
  return { items, continuations, headerTitle, headerSubtitle };
}

export async function fetchYtmPlaylist(
  playlistId: string,
  maxTracks = 500
): Promise<YtmParsedPlaylist> {
  const browseId = playlistId.startsWith('VL') ? playlistId : `VL${playlistId}`;
  const firstPage = await postInnertube<Record<string, unknown>>('browse', { browseId });
  const parsedFirst = collectNodes(firstPage);

  const tracks: YtmParsedTrack[] = [];
  const seen = new Set<string>();

  const pushItems = (rawItems: ResponsiveListItem[]) => {
    for (const raw of rawItems) {
      const t = parseResponsiveItem(raw);
      if (t && !seen.has(t.videoId)) {
        seen.add(t.videoId);
        tracks.push(t);
        if (tracks.length >= maxTracks) break;
      }
    }
  };

  pushItems(parsedFirst.items);

  let nextToken = parsedFirst.continuations[0];
  let pageCount = 0;
  while (nextToken && tracks.length < maxTracks && pageCount < 8) {
    pageCount++;
    const nextData = await postInnertube<Record<string, unknown>>('browse', {
      continuation: nextToken,
    });
    const parsedNext = collectNodes(nextData);
    pushItems(parsedNext.items);
    nextToken = parsedNext.continuations[0];
  }

  if (tracks.length === 0) {
    throw new Error(
      'No tracks found for this playlist. Make sure the playlist is Public or Unlisted (not Private).'
    );
  }

  return {
    playlistId: playlistId.replace(/^VL/, ''),
    title: parsedFirst.headerTitle || `Playlist ${playlistId}`,
    subtitle: parsedFirst.headerSubtitle,
    tracks,
  };
}

export async function fetchYtmSong(videoId: string): Promise<YtmParsedTrack> {
  const data = await postInnertube<Record<string, unknown>>('next', { videoId });

  interface PanelVideoRenderer {
    videoId?: string;
    title?: { runs?: TextRun[] };
    longBylineText?: { runs?: TextRun[] };
    shortBylineText?: { runs?: TextRun[] };
    lengthText?: { runs?: TextRun[] };
    thumbnail?: { thumbnails?: YtmThumbnail[] };
  }

  let found: PanelVideoRenderer | null = null;
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object' || found) return;
    if (Array.isArray(node)) {
      for (const x of node) walk(x);
      return;
    }
    const obj = node as Record<string, unknown>;
    if (obj.playlistPanelVideoRenderer) {
      found = obj.playlistPanelVideoRenderer as PanelVideoRenderer;
      return;
    }
    for (const v of Object.values(obj)) walk(v);
  };
  walk(data);

  if (found) {
    const panel = found as PanelVideoRenderer;
    const byline = joinRuns(panel.longBylineText?.runs) || joinRuns(panel.shortBylineText?.runs);
    const parts = byline.split(' • ').map((s) => s.trim()).filter(Boolean);
    const { coverUrl, highResCoverUrl } = pickThumbnailUrl(
      panel.thumbnail?.thumbnails,
      videoId
    );
    return {
      videoId: panel.videoId || videoId,
      title: joinRuns(panel.title?.runs) || 'Unknown Track',
      artist: parts[0] || 'Unknown Artist',
      album: parts[1],
      duration: joinRuns(panel.lengthText?.runs) || undefined,
      coverUrl,
      highResCoverUrl,
    };
  }

  // Fallback to YouTube oEmbed
  const oembedRes = await fetch(
    `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`,
    { cache: 'no-store' }
  );
  if (!oembedRes.ok) {
    throw new Error(`Could not find track metadata for video ID "${videoId}".`);
  }
  const oembed = (await oembedRes.json()) as {
    title?: string;
    author_name?: string;
    thumbnail_url?: string;
  };
  const fallbackThumb = oembed.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  return {
    videoId,
    title: oembed.title || videoId,
    artist: oembed.author_name || 'YouTube Artist',
    coverUrl: fallbackThumb,
    highResCoverUrl: fallbackThumb,
  };
}

export async function searchYtmSongs(
  query: string,
  limit = 12
): Promise<YtmParsedTrack[]> {
  const data = await postInnertube<Record<string, unknown>>('search', {
    query,
    params: 'EgWKAQIIAWoMEAMQBBAJEAoQBRAV', // Songs filter
  });

  const { items } = collectNodes(data);
  const results: YtmParsedTrack[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    const parsed = parseResponsiveItem(item);
    if (parsed && !seen.has(parsed.videoId)) {
      seen.add(parsed.videoId);
      results.push(parsed);
      if (results.length >= limit) break;
    }
  }

  return results;
}
