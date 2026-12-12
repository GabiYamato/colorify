import type { CollageConfig, CollageGrid } from '@/domain/entities/Collage';
import type { Track } from '@/domain/entities/Track';
import { buildSortedCollage } from '@/domain/services/collageSorter';

export class BuildCollageUseCase {
  execute(
    tracks: Track[],
    config: CollageConfig,
    customOrderIds?: string[]
  ): CollageGrid {
    return buildSortedCollage(tracks, config, customOrderIds);
  }

  swapCells(
    currentGrid: CollageGrid,
    fromCellIndex: number,
    toCellIndex: number
  ): string[] {
    const ids = currentGrid.cells
      .map((c) => c.track?.id)
      .filter((id): id is string => Boolean(id));

    if (
      fromCellIndex < 0 ||
      toCellIndex < 0 ||
      fromCellIndex >= currentGrid.cells.length ||
      toCellIndex >= currentGrid.cells.length
    ) {
      return ids;
    }

    const fromTrack = currentGrid.cells[fromCellIndex]?.track;
    const toTrack = currentGrid.cells[toCellIndex]?.track;
    if (!fromTrack || !toTrack) return ids;

    const fromPos = ids.indexOf(fromTrack.id);
    const toPos = ids.indexOf(toTrack.id);
    if (fromPos === -1 || toPos === -1) return ids;

    const next = [...ids];
    [next[fromPos], next[toPos]] = [next[toPos], next[fromPos]];
    return next;
  }
}
