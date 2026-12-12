import { extractVideoId, resizeYtmThumbnail } from './ytmUrlParser';

export interface ParsedLikedSongEntry {
  kind: 'resolved' | 'videoId' | 'query';
  value: string;
  resolvedTrack?: {
    videoId: string;
    title: string;
    artist: string;
    coverUrl: string;
    highResCoverUrl: string;
  };
}

function splitCsvLine(line: string): string[] {
  const cols: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cols.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cols.push(current.trim());
  return cols;
}

/**
 * Parses JSON from the browser Liked Songs extractor, Google Takeout CSV
 * (liked-music.csv / music-library-songs.csv), raw URLs, or "Song - Artist" lines.
 */
export function parseLikedSongsText(rawText: string, maxEntries = 2000): ParsedLikedSongEntry[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  // 1. Check for JSON array from browser Liked Songs script
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed) as Array<{
        videoId?: string;
        title?: string;
        artist?: string;
        coverUrl?: string;
      }>;
      if (Array.isArray(parsed)) {
        const out: ParsedLikedSongEntry[] = [];
        const seen = new Set<string>();
        for (const row of parsed) {
          if (out.length >= maxEntries) break;
          const vid = row.videoId ? extractVideoId(row.videoId) || row.videoId : null;
          const validCover =
            typeof row.coverUrl === 'string' &&
            row.coverUrl.startsWith('https://') &&
            !row.coverUrl.startsWith('data:');
          if (vid && row.title && validCover && row.coverUrl) {
            if (seen.has(vid)) continue;
            seen.add(vid);
            out.push({
              kind: 'resolved',
              value: vid,
              resolvedTrack: {
                videoId: vid,
                title: row.title,
                artist: row.artist || 'YouTube Music Artist',
                coverUrl: resizeYtmThumbnail(row.coverUrl, 226),
                highResCoverUrl: resizeYtmThumbnail(row.coverUrl, 544),
              },
            });
          } else if (vid) {
            if (seen.has(vid)) continue;
            seen.add(vid);
            out.push({ kind: 'videoId', value: vid });
          } else if (row.title) {
            const q = [row.title, row.artist].filter(Boolean).join(' - ');
            if (!seen.has(q.toLowerCase())) {
              seen.add(q.toLowerCase());
              out.push({ kind: 'query', value: q });
            }
          }
        }
        if (out.length > 0) return out;
      }
    } catch {
      // fall through to line parser
    }
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const entries: ParsedLikedSongEntry[] = [];
  const seen = new Set<string>();

  const firstCols = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
  const videoIdCol = firstCols.findIndex((c) => c === 'video id' || c === 'videoid' || c === 'id');
  const titleCol = firstCols.findIndex((c) => c.includes('song title') || c === 'title' || c === 'name');
  const artistCol = firstCols.findIndex((c) => c.includes('artist'));

  const isCsv = lines[0].includes(',') && (videoIdCol !== -1 || titleCol !== -1);
  const startIndex = isCsv ? 1 : 0;

  for (let i = startIndex; i < lines.length && entries.length < maxEntries; i++) {
    const line = lines[i];

    if (isCsv) {
      const cols = splitCsvLine(line);
      const vid = videoIdCol >= 0 ? extractVideoId(cols[videoIdCol] || '') : null;
      if (vid) {
        if (!seen.has(vid)) {
          seen.add(vid);
          entries.push({ kind: 'videoId', value: vid });
        }
        continue;
      }
      const title = titleCol >= 0 ? cols[titleCol] : '';
      const artist = artistCol >= 0 ? cols[artistCol] : '';
      const q = [title, artist].filter(Boolean).join(' - ').trim();
      if (q && !seen.has(q.toLowerCase())) {
        seen.add(q.toLowerCase());
        entries.push({ kind: 'query', value: q });
      }
      continue;
    }

    const vid = extractVideoId(line);
    if (vid) {
      if (!seen.has(vid)) {
        seen.add(vid);
        entries.push({ kind: 'videoId', value: vid });
      }
    } else if (!seen.has(line.toLowerCase())) {
      seen.add(line.toLowerCase());
      entries.push({ kind: 'query', value: line });
    }
  }

  return entries;
}
