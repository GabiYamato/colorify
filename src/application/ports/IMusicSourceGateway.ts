import type { MusicSource, Track } from '@/domain/entities/Track';

export interface ImportedMusicBatch {
  source: MusicSource;
  tracks: Track[];
}

export interface SearchTrackHit {
  videoId: string;
  title: string;
  artist: string;
  album?: string;
  duration?: string;
  coverUrl: string;
  highResCoverUrl: string;
}

export interface IMusicSourceGateway {
  fetchPlaylistByUrlOrId(input: string): Promise<ImportedMusicBatch>;
  fetchSongByUrlOrId(input: string): Promise<ImportedMusicBatch>;
  searchSongs(query: string, limit?: number): Promise<SearchTrackHit[]>;
  importFromLikedSongsText(rawText: string, sourceName?: string): Promise<ImportedMusicBatch>;
}
