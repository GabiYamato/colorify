import type { MusicSource, Track } from '@/domain/entities/Track';
import type { IMusicSourceGateway, ImportedMusicBatch } from '../ports/IMusicSourceGateway';

export interface MergeTracksResult {
  tracks: Track[];
  addedCount: number;
  skippedDuplicateCount: number;
  source: MusicSource;
}

export class ImportMusicSourceUseCase {
  constructor(private readonly gateway: IMusicSourceGateway) {}

  async importUrlOrInput(input: string): Promise<ImportedMusicBatch> {
    const trimmed = input.trim();
    if (!trimmed) {
      throw new Error('Please enter a YouTube Music playlist URL, song URL, or playlist ID.');
    }

    const looksLikePlaylist =
      /[?&]list=/.test(trimmed) ||
      /^(PL|OLAK5uy_|RDCLAK5uy_|UU|FL|LL|VL)[A-Za-z0-9_-]+$/.test(trimmed);

    if (looksLikePlaylist) {
      return this.gateway.fetchPlaylistByUrlOrId(trimmed);
    }

    return this.gateway.fetchSongByUrlOrId(trimmed);
  }

  async importLikedSongsDump(rawText: string, sourceName?: string): Promise<ImportedMusicBatch> {
    if (!rawText.trim()) {
      throw new Error('Paste your Liked Songs CSV, track list, or URLs first.');
    }
    return this.gateway.importFromLikedSongsText(rawText, sourceName);
  }

  mergeIntoCollection(
    existing: Track[],
    incoming: ImportedMusicBatch,
    deduplicateByVideoId = true
  ): MergeTracksResult {
    const seenVideoIds = new Set(existing.map((t) => t.videoId));
    const merged = [...existing];
    let addedCount = 0;
    let skippedDuplicateCount = 0;

    for (const track of incoming.tracks) {
      if (deduplicateByVideoId && seenVideoIds.has(track.videoId)) {
        skippedDuplicateCount++;
        continue;
      }
      seenVideoIds.add(track.videoId);
      merged.push(track);
      addedCount++;
    }

    return {
      tracks: merged,
      addedCount,
      skippedDuplicateCount,
      source: {
        ...incoming.source,
        trackCount: addedCount,
      },
    };
  }
}
