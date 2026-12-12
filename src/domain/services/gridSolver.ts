import type { GridFillPolicy, GridShape, RectangleAspect } from '../value-objects/CollageTypes';

export interface GridDimensions {
  rows: number;
  cols: number;
}

function getAspectNumeric(aspect: RectangleAspect): number {
  switch (aspect) {
    case '16:9':
      return 16 / 9;
    case '16:10':
      return 16 / 10;
    case '4:3':
      return 4 / 3;
    case '3:2':
      return 3 / 2;
    case '21:9':
      return 21 / 9;
    case '2:3':
      return 2 / 3;
    case '9:16':
      return 9 / 16;
    default:
      return 16 / 9;
  }
}

/**
 * Computes optimal grid dimensions (rows x cols) for a collection of tracks.
 */
export function solveGridDimensions(
  trackCount: number,
  shape: GridShape,
  aspectRatio: RectangleAspect,
  customColumns: number,
  fillPolicy: GridFillPolicy
): GridDimensions {
  if (trackCount <= 0) {
    return { rows: 1, cols: 1 };
  }

  if (shape === 'square') {
    if (fillPolicy === 'trim-to-fit') {
      const side = Math.max(1, Math.floor(Math.sqrt(trackCount)));
      return { rows: side, cols: side };
    }
    const side = Math.max(1, Math.ceil(Math.sqrt(trackCount)));
    // If N fits inside side x (side - 1) and fillPolicy is preserve-all, prefer tighter near-square
    // unless exact square is strictly desired; wait: user asked for square or rectangle,
    // so keeping cols === rows for 'square' guarantees a true square grid!
    return { rows: side, cols: side };
  }

  // Rectangle grid
  if (aspectRatio === 'custom-cols') {
    const cols = Math.max(1, Math.min(40, Math.round(customColumns || 1)));
    const rows =
      fillPolicy === 'trim-to-fit'
        ? Math.max(1, Math.floor(trackCount / cols))
        : Math.max(1, Math.ceil(trackCount / cols));
    return { rows, cols };
  }

  const targetRatio = getAspectNumeric(aspectRatio); // cols / rows

  if (fillPolicy === 'trim-to-fit') {
    // Largest rows*cols <= trackCount whose ratio is closest to targetRatio
    let bestRows = 1;
    let bestCols = 1;
    let bestScore = Infinity;

    for (let cols = 1; cols <= trackCount; cols++) {
      const rows = Math.floor(trackCount / cols);
      if (rows < 1) continue;
      if (cols === rows && Math.abs(targetRatio - 1) > 0.1) continue;
      const used = rows * cols;
      const wastePenalty = (trackCount - used) / trackCount;
      const ratioPenalty = Math.abs(Math.log(cols / rows / targetRatio));
      const score = ratioPenalty * 2 + wastePenalty * 0.8;
      if (score < bestScore) {
        bestScore = score;
        bestRows = rows;
        bestCols = cols;
      }
    }
    return { rows: bestRows, cols: bestCols };
  }

  // Fit all tracks into a rectangle near targetRatio
  const approxCols = Math.max(1, Math.round(Math.sqrt(trackCount * targetRatio)));
  const candidates = new Set<number>();
  for (let dc = -3; dc <= 3; dc++) {
    if (approxCols + dc >= 1) candidates.add(approxCols + dc);
  }

  let bestCols = approxCols;
  let bestRows = Math.ceil(trackCount / bestCols);
  let bestScore = Infinity;

  for (const cols of candidates) {
    const rows = Math.max(1, Math.ceil(trackCount / cols));
    const ratioPenalty = Math.abs(Math.log(cols / rows / targetRatio));
    const emptyPenalty = (rows * cols - trackCount) / Math.max(1, rows * cols);
    const squarePenalty = cols === rows && trackCount > 2 ? 0.25 : 0;
    const score = ratioPenalty * 2.2 + emptyPenalty * 0.75 + squarePenalty;
    if (score < bestScore) {
      bestScore = score;
      bestCols = cols;
      bestRows = rows;
    }
  }

  return { rows: bestRows, cols: bestCols };
}
