import type { Track } from '@/domain/entities/Track';
import type { IColorExtractor } from '../ports/IColorExtractor';

export interface ColorAnalysisProgress {
  completed: number;
  total: number;
  trackId: string;
}

export class AnalyzeTrackColorsUseCase {
  constructor(private readonly extractor: IColorExtractor) {}

  async execute(
    tracks: Track[],
    onProgress?: (progress: ColorAnalysisProgress) => void,
    concurrency = 6
  ): Promise<Track[]> {
    const results = [...tracks];
    const pendingIndices: number[] = [];

    for (let i = 0; i < results.length; i++) {
      if (!results[i].colorProfile) {
        pendingIndices.push(i);
      }
    }

    if (pendingIndices.length === 0) return results;

    let cursor = 0;
    let completed = 0;
    const total = pendingIndices.length;

    const worker = async () => {
      while (cursor < pendingIndices.length) {
        const idx = pendingIndices[cursor++];
        const track = results[idx];
        try {
          const profile = await this.extractor.extractFromImageUrl(track.coverUrl);
          results[idx] = { ...track, colorProfile: profile };
        } catch {
          // Leave undefined; sorter gracefully handles tracks without profile
        } finally {
          completed++;
          onProgress?.({ completed, total, trackId: track.id });
        }
      }
    };

    const workers = Array.from({ length: Math.min(concurrency, pendingIndices.length) }, () =>
      worker()
    );
    await Promise.all(workers);

    return results;
  }
}
