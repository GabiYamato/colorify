import type {
  IMusicSourceGateway,
  ImportedMusicBatch,
  SearchTrackHit,
} from '@/application/ports/IMusicSourceGateway';
import type { Track } from '@/domain/entities/Track';
import { parseLikedSongsText } from './takeoutParser';
import { extractPlaylistId, extractVideoId } from './ytmUrlParser';

interface ApiTrackDto {
  videoId: string;
  title: string;
  artist: string;
  album?: string;
  duration?: string;
  coverUrl: string;
  highResCoverUrl: string;
}

function makeInstanceId(sourceId: string, videoId: string, index: number): string {
  return `${sourceId}::${videoId}::${index}`;
}

function toDomainTracks(
  dtos: ApiTrackDto[],
  sourceId: string,
  sourceTitle: string
): Track[] {
  return dtos.map((dto, index) => ({
    id: makeInstanceId(sourceId, dto.videoId, index),
    videoId: dto.videoId,
    title: dto.title,
    artist: dto.artist,
    album: dto.album,
    duration: dto.duration,
    coverUrl: dto.coverUrl,
    highResCoverUrl: dto.highResCoverUrl,
    sourceId,
    sourceTitle,
    included: true,
  }));
}

export class ClientMusicGateway implements IMusicSourceGateway {
  async fetchPlaylistByUrlOrId(input: string): Promise<ImportedMusicBatch> {
    const playlistId = extractPlaylistId(input) || input.trim();
    const res = await fetch(
      `/api/ytm/playlist?list=${encodeURIComponent(playlistId)}`
    );
    const data = (await res.json()) as {
      error?: string;
      playlistId: string;
      title: string;
      subtitle?: string;
      tracks: ApiTrackDto[];
    };

    if (!res.ok) {
      throw new Error(data.error || 'Failed to load YouTube Music playlist.');
    }

    const sourceId = `pl_${data.playlistId}_${Date.now()}`;
    const tracks = toDomainTracks(data.tracks, sourceId, data.title);

    return {
      source: {
        id: sourceId,
        type: 'playlist',
        title: data.title,
        subtitle: data.subtitle,
        url: input,
        trackCount: tracks.length,
        importedAt: new Date().toISOString(),
      },
      tracks,
    };
  }

  async fetchSongByUrlOrId(input: string): Promise<ImportedMusicBatch> {
    const videoId = extractVideoId(input);
    if (!videoId) {
      // Fallback: treat as search query and grab top match
      const hits = await this.searchSongs(input, 1);
      if (hits.length === 0) {
        throw new Error(`No YouTube Music track found for "${input}".`);
      }
      const hit = hits[0];
      const sourceId = `song_${hit.videoId}_${Date.now()}`;
      return {
        source: {
          id: sourceId,
          type: 'songs',
          title: hit.title,
          subtitle: hit.artist,
          trackCount: 1,
          importedAt: new Date().toISOString(),
        },
        tracks: toDomainTracks([hit], sourceId, 'Single Songs'),
      };
    }

    const res = await fetch(`/api/ytm/song?v=${encodeURIComponent(videoId)}`);
    const data = (await res.json()) as { error?: string; track: ApiTrackDto };
    if (!res.ok) {
      throw new Error(data.error || 'Failed to load YouTube Music track.');
    }

    const sourceId = `song_${data.track.videoId}_${Date.now()}`;
    return {
      source: {
        id: sourceId,
        type: 'songs',
        title: data.track.title,
        subtitle: data.track.artist,
        url: input,
        trackCount: 1,
        importedAt: new Date().toISOString(),
      },
      tracks: toDomainTracks([data.track], sourceId, 'Single Songs'),
    };
  }

  async searchSongs(query: string, limit = 12): Promise<SearchTrackHit[]> {
    const res = await fetch(
      `/api/ytm/search?q=${encodeURIComponent(query)}&limit=${limit}`
    );
    const data = (await res.json()) as { error?: string; results: SearchTrackHit[] };
    if (!res.ok) {
      throw new Error(data.error || 'YouTube Music search failed.');
    }
    return data.results;
  }

  async importFromLikedSongsText(
    rawText: string,
    sourceName = 'Liked Songs Import'
  ): Promise<ImportedMusicBatch> {
    const entries = parseLikedSongsText(rawText, 2000);
    if (entries.length === 0) {
      throw new Error('Could not recognize any songs, JSON, CSV, or URLs in the text.');
    }

    const resolved: ApiTrackDto[] = [];
    const pendingEntries: typeof entries = [];

    for (const entry of entries) {
      if (entry.kind === 'resolved' && entry.resolvedTrack) {
        resolved.push(entry.resolvedTrack);
      } else {
        pendingEntries.push(entry);
      }
    }

    const concurrency = 4;
    let cursor = 0;

    const worker = async () => {
      while (cursor < pendingEntries.length) {
        const entry = pendingEntries[cursor++];
        try {
          if (entry.kind === 'videoId') {
            const res = await fetch(`/api/ytm/song?v=${encodeURIComponent(entry.value)}`);
            if (res.ok) {
              const data = (await res.json()) as { track: ApiTrackDto };
              resolved.push(data.track);
            } else {
              resolved.push({
                videoId: entry.value,
                title: entry.fallbackTitle || entry.value,
                artist: entry.fallbackArtist || 'YouTube Music Artist',
                coverUrl: `https://i.ytimg.com/vi/${entry.value}/hqdefault.jpg`,
                highResCoverUrl: `https://i.ytimg.com/vi/${entry.value}/hqdefault.jpg`,
              });
            }
          } else {
            const hits = await this.searchSongs(entry.value, 1);
            if (hits[0]) resolved.push(hits[0]);
          }
        } catch {
          if (entry.kind === 'videoId') {
            resolved.push({
              videoId: entry.value,
              title: entry.fallbackTitle || entry.value,
              artist: entry.fallbackArtist || 'YouTube Music Artist',
              coverUrl: `https://i.ytimg.com/vi/${entry.value}/hqdefault.jpg`,
              highResCoverUrl: `https://i.ytimg.com/vi/${entry.value}/hqdefault.jpg`,
            });
          }
        }
      }
    };

    if (pendingEntries.length > 0) {
      await Promise.all(
        Array.from({ length: Math.min(concurrency, pendingEntries.length) }, () => worker())
      );
    }

    if (resolved.length === 0) {
      throw new Error('None of the pasted tracks could be resolved on YouTube Music.');
    }

    const sourceId = `liked_${Date.now()}`;
    return {
      source: {
        id: sourceId,
        type: 'liked-songs',
        title: sourceName,
        subtitle: `${resolved.length} resolved tracks`,
        trackCount: resolved.length,
        importedAt: new Date().toISOString(),
      },
      tracks: toDomainTracks(resolved, sourceId, sourceName),
    };
  }
}
