import { extractVideoId, resizeYtmThumbnail } from './ytmUrlParser';

export interface ParsedLikedSongEntry {
  kind: 'resolved' | 'videoId' | 'query';
  value: string;
  fallbackTitle?: string;
  fallbackArtist?: string;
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

function isUrlInput(line: string): boolean {
  return /^(https?:\/\/)?(www\.|music\.)?(youtube\.com|youtu\.be)\//i.test(line);
}

function looksLikeCodeOrGarbage(line: string): boolean {
  return /[{};<>[\]=`]|=>|function\s*\(|const\s+|let\s+|var\s+|import\s+|error:/i.test(
    line
  );
}

/**
 * Strictly parses JSON from the browser Liked Songs script, Google Takeout CSV
 * (liked-music.csv / music-library-songs.csv), YouTube URLs, or "Song - Artist" lines.
 * Rejects invalid/malformed inputs instead of running bogus searches.
 */
export function parseLikedSongsText(
  rawText: string,
  maxEntries = 2000
): ParsedLikedSongEntry[] {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Input is empty. Upload colorify-liked-songs.json, a Takeout CSV, or YouTube URLs.');
  }

  // 1. Strict JSON handling if input looks like JSON
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      throw new Error(
        'Invalid JSON format. Upload or paste the complete colorify-liked-songs.json array.'
      );
    }

    const list = Array.isArray(parsed)
      ? parsed
      : parsed &&
          typeof parsed === 'object' &&
          Array.isArray((parsed as { tracks?: unknown[] }).tracks)
        ? (parsed as { tracks: unknown[] }).tracks
        : null;

    if (!list) {
      throw new Error(
        'Invalid JSON structure. Expected an array of song objects with videoId/title.'
      );
    }

    const out: ParsedLikedSongEntry[] = [];
    const seen = new Set<string>();

    for (const item of list) {
      if (out.length >= maxEntries) break;
      if (!item || typeof item !== 'object') continue;
      const row = item as {
        videoId?: unknown;
        title?: unknown;
        artist?: unknown;
        coverUrl?: unknown;
      };
      const rawVid = typeof row.videoId === 'string' ? row.videoId : '';
      const vid = rawVid ? extractVideoId(rawVid) || (/^[A-Za-z0-9_-]{11}$/.test(rawVid) ? rawVid : null) : null;
      const title = typeof row.title === 'string' ? row.title.trim() : '';
      const artist = typeof row.artist === 'string' ? row.artist.trim() : '';
      const cover = typeof row.coverUrl === 'string' ? row.coverUrl.trim() : '';
      const validCover = cover.startsWith('https://') && !cover.startsWith('data:');

      if (vid && title && validCover) {
        if (seen.has(vid)) continue;
        seen.add(vid);
        out.push({
          kind: 'resolved',
          value: vid,
          resolvedTrack: {
            videoId: vid,
            title,
            artist: artist || 'YouTube Music Artist',
            coverUrl: resizeYtmThumbnail(cover, 226),
            highResCoverUrl: resizeYtmThumbnail(cover, 544),
          },
        });
      } else if (vid) {
        if (seen.has(vid)) continue;
        seen.add(vid);
        out.push({
          kind: 'videoId',
          value: vid,
          fallbackTitle: title || undefined,
          fallbackArtist: artist || undefined,
        });
      } else if (title && !looksLikeCodeOrGarbage(title)) {
        const q = [title, artist].filter(Boolean).join(' - ');
        if (!seen.has(q.toLowerCase())) {
          seen.add(q.toLowerCase());
          out.push({ kind: 'query', value: q });
        }
      }
    }

    if (out.length === 0) {
      throw new Error('No valid songs found in the JSON data.');
    }
    return out;
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    throw new Error('No valid lines found.');
  }

  const entries: ParsedLikedSongEntry[] = [];
  const seen = new Set<string>();

  // 2. Strict CSV handling
  const firstCols = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
  const videoIdCol = firstCols.findIndex(
    (c) => c === 'video id' || c === 'videoid' || c === 'id'
  );
  const titleCol = firstCols.findIndex(
    (c) => c.includes('song title') || c === 'title' || c === 'name'
  );
  const artistCol = firstCols.findIndex((c) => c.includes('artist'));
  const hasCsvHeader = lines[0].includes(',') && (videoIdCol !== -1 || titleCol !== -1);

  if (hasCsvHeader) {
    for (let i = 1; i < lines.length && entries.length < maxEntries; i++) {
      const cols = splitCsvLine(lines[i]);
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
      if (q && !looksLikeCodeOrGarbage(q) && !seen.has(q.toLowerCase())) {
        seen.add(q.toLowerCase());
        entries.push({ kind: 'query', value: q });
      }
    }
    if (entries.length === 0) {
      throw new Error(
        'CSV header detected, but no valid Video IDs or Song Titles were found.'
      );
    }
    return entries;
  }

  // 3. Plain text: strictly YouTube URLs, exact 11-char video IDs, or "Title - Artist" lines
  for (let i = 0; i < lines.length && entries.length < maxEntries; i++) {
    const line = lines[i];
    if (isUrlInput(line) || /^[A-Za-z0-9_-]{11}$/.test(line)) {
      const vid = extractVideoId(line);
      if (vid && !seen.has(vid)) {
        seen.add(vid);
        entries.push({ kind: 'videoId', value: vid });
      }
      continue;
    }

    if (
      !looksLikeCodeOrGarbage(line) &&
      line.length >= 3 &&
      line.length <= 160 &&
      /\s[-–—]\s|\s+by\s+/i.test(line)
    ) {
      if (!seen.has(line.toLowerCase())) {
        seen.add(line.toLowerCase());
        entries.push({ kind: 'query', value: line });
      }
    }
  }

  if (entries.length === 0) {
    throw new Error(
      'Unrecognized input. Paste valid JSON, a Google Takeout CSV, YouTube URLs, or "Song - Artist" lines.'
    );
  }

  return entries;
}
