import type { CollageConfig, CollageGrid } from '../entities/Collage';
import type { OklabColor, Track } from '../entities/Track';
import type { ColorProperty, GradientPreset } from '../value-objects/CollageTypes';
import { hexToRgb, lerpOklab, oklabDistanceSq, rgbToOklab } from './colorMath';
import { solveGridDimensions } from './gridSolver';

export function getGradientStopHexes(
  preset: GradientPreset,
  customStops: string[]
): string[] {
  switch (preset) {
    case 'sunset-to-ocean':
      return ['#ff7b54', '#f59e0b', '#114b8b'];
    case 'daylight-to-midnight':
      return ['#f8fafc', '#94a3b8', '#0e172a'];
    case 'aurora-glass':
      return ['#6df0c8', '#56b4f9', '#2a459c'];
    case 'sakura-dusk':
      return ['#ffd6e7', '#f472b6', '#4c1d95'];
    case 'rainbow-matrix':
      return ['#ff4d6d', '#ffb703', '#38b000', '#00b4d8', '#7209b7'];
    case 'custom-multi':
    default:
      return customStops.length >= 2 ? customStops : ['#ff7b54', '#1b6ca8'];
  }
}

function getTrackLab(track: Track): OklabColor {
  if (track.colorProfile) return track.colorProfile.oklab;
  return { L: 0.5, a: 0, b: 0 };
}

function getPropertyScore(track: Track, prop: ColorProperty): number {
  const p = track.colorProfile;
  if (!p) return 0;
  switch (prop) {
    case 'hue': {
      if (p.chroma < 0.025) return 360 + (1 - p.luminance) * 100;
      return p.hsl.h;
    }
    case 'luminance':
      return p.luminance;
    case 'saturation':
      return p.chroma;
    case 'warmth':
      return p.warmth;
  }
}

function secondaryScore(track: Track, prop: ColorProperty): number {
  const p = track.colorProfile;
  if (!p) return 0;
  if (prop === 'hue') return p.luminance;
  return p.hsl.h;
}

function sampleMultiStopOklab(stops: OklabColor[], t: number): OklabColor {
  if (stops.length === 0) return { L: 0.5, a: 0, b: 0 };
  if (stops.length === 1) return stops[0];
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const localT = scaled - idx;
  return lerpOklab(stops[idx], stops[idx + 1], localT);
}

function buildGradientField(
  rows: number,
  cols: number,
  config: CollageConfig
): OklabColor[] {
  const total = rows * cols;
  const field: OklabColor[] = new Array(total);
  const angleRad = (config.gradientAngleDeg * Math.PI) / 180;
  const dirX = Math.cos(angleRad);
  const dirY = Math.sin(angleRad);

  const projectT = (nx: number, ny: number): number => {
    const cx = nx - 0.5;
    const cy = ny - 0.5;
    const maxSpan = (Math.abs(dirX) + Math.abs(dirY)) * 0.5 || 0.5;
    return Math.max(0, Math.min(1, (cx * dirX + cy * dirY) / (2 * maxSpan) + 0.5));
  };

  if (config.gradientPreset === 'rainbow-matrix') {
    for (let r = 0; r < rows; r++) {
      const ny = rows === 1 ? 0.5 : r / (rows - 1);
      for (let c = 0; c < cols; c++) {
        const nx = cols === 1 ? 0.5 : c / (cols - 1);
        const angle = nx * Math.PI * 2;
        const L = 0.84 - ny * 0.52;
        const chroma = 0.16;
        field[r * cols + c] = {
          L,
          a: Math.cos(angle) * chroma,
          b: Math.sin(angle) * chroma,
        };
      }
    }
    return field;
  }

  const stopHexes = getGradientStopHexes(config.gradientPreset, config.gradientStops);
  const stopLabs = stopHexes.map((hex) => rgbToOklab(hexToRgb(hex)));

  for (let r = 0; r < rows; r++) {
    const ny = rows === 1 ? 0.5 : r / (rows - 1);
    for (let c = 0; c < cols; c++) {
      const nx = cols === 1 ? 0.5 : c / (cols - 1);
      const t = projectT(nx, ny);
      field[r * cols + c] = sampleMultiStopOklab(stopLabs, t);
    }
  }
  return field;
}

function radialDistance(r: number, c: number, rows: number, cols: number): number {
  const cr = (rows - 1) / 2;
  const cc = (cols - 1) / 2;
  const dr = r - cr;
  const dc = c - cc;
  const maxD = Math.hypot(cr, cc) || 1;
  return Math.hypot(dr, dc) / maxD;
}

function assignTracksToLabField(tracks: Track[], targets: OklabColor[]): Track[] {
  const n = Math.min(tracks.length, targets.length);
  if (n <= 1) return tracks.slice(0, n);

  const trackLabs = tracks.slice(0, n).map(getTrackLab);
  const assigned = new Array<number>(n);
  const used = new Uint8Array(n);

  for (let slot = 0; slot < n; slot++) {
    let bestTrack = -1;
    let bestDist = Infinity;
    const tLab = targets[slot];
    for (let ti = 0; ti < n; ti++) {
      if (used[ti]) continue;
      const d = oklabDistanceSq(trackLabs[ti], tLab);
      if (d < bestDist) {
        bestDist = d;
        bestTrack = ti;
      }
    }
    assigned[slot] = bestTrack;
    used[bestTrack] = 1;
  }

  const maxPasses = n > 250 ? 2 : 5;
  for (let pass = 0; pass < maxPasses; pass++) {
    let improved = false;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const ti = assigned[i];
        const tj = assigned[j];
        const currCost =
          oklabDistanceSq(trackLabs[ti], targets[i]) +
          oklabDistanceSq(trackLabs[tj], targets[j]);
        const swapCost =
          oklabDistanceSq(trackLabs[tj], targets[i]) +
          oklabDistanceSq(trackLabs[ti], targets[j]);
        if (swapCost + 1e-7 < currCost) {
          assigned[i] = tj;
          assigned[j] = ti;
          improved = true;
        }
      }
    }
    if (!improved) break;
  }

  return assigned.map((ti) => tracks[ti]);
}

function buildTrackPool(
  tracks: Track[],
  capacity: number,
  fillPolicy: CollageConfig['fillPolicy']
): Track[] {
  if (tracks.length === 0) return [];
  if (fillPolicy === 'trim-to-fit') {
    return tracks.slice(0, capacity);
  }
  if (fillPolicy === 'repeat-to-fill' && tracks.length < capacity) {
    const out = [...tracks];
    let idx = 0;
    while (out.length < capacity) {
      out.push(tracks[idx % tracks.length]);
      idx++;
    }
    return out;
  }
  return tracks.slice(0, capacity);
}

export function buildSortedCollage(
  allTracks: Track[],
  config: CollageConfig,
  customOrderIds?: string[]
): CollageGrid {
  const included = allTracks.filter((t) => t.included);
  const { rows, cols } = solveGridDimensions(
    included.length,
    config.shape,
    config.aspectRatio,
    config.customColumns,
    config.fillPolicy
  );
  const capacity = rows * cols;
  const pool = buildTrackPool(included, capacity, config.fillPolicy);

  if (pool.length === 0) {
    return {
      rows,
      cols,
      cells: Array.from({ length: capacity }, (_, index) => ({
        index,
        row: Math.floor(index / cols),
        col: index % cols,
        track: null,
      })),
      usedTracksCount: 0,
      totalAvailableTracks: 0,
    };
  }

  let ordered: Track[] = [];

  if (config.sortMode === 'custom') {
    if (customOrderIds && customOrderIds.length > 0) {
      const byId = new Map(pool.map((t) => [t.id, t]));
      const seen = new Set<string>();
      for (const id of customOrderIds) {
        const item = byId.get(id);
        if (item && !seen.has(id)) {
          ordered.push(item);
          seen.add(id);
        }
      }
      for (const t of pool) {
        if (!seen.has(t.id)) ordered.push(t);
      }
    } else {
      ordered = [...pool];
    }
  } else if (config.sortMode === 'top-to-bottom' || config.sortMode === 'bottom-to-top') {
    const descending = config.sortMode === 'top-to-bottom';
    const ascendingHue = config.colorProperty === 'hue' ? descending : !descending;

    const sorted = [...pool].sort((a, b) => {
      const sa = getPropertyScore(a, config.colorProperty);
      const sb = getPropertyScore(b, config.colorProperty);
      const primaryDiff =
        config.colorProperty === 'hue'
          ? ascendingHue
            ? sa - sb
            : sb - sa
          : descending
            ? sb - sa
            : sa - sb;
      if (Math.abs(primaryDiff) > 1e-4) return primaryDiff;
      return secondaryScore(b, config.colorProperty) - secondaryScore(a, config.colorProperty);
    });

    ordered = [];
    for (let r = 0; r < rows; r++) {
      const rowSlice = sorted.slice(r * cols, (r + 1) * cols);
      if (rowSlice.length > 1) {
        rowSlice.sort((a, b) => {
          const sa = secondaryScore(a, config.colorProperty);
          const sb = secondaryScore(b, config.colorProperty);
          return r % 2 === 0 ? sa - sb : sb - sa;
        });
      }
      ordered.push(...rowSlice);
    }
  } else if (config.sortMode === 'gradient') {
    const fullField = buildGradientField(rows, cols, config);
    const activeField = fullField.slice(0, pool.length);
    ordered = assignTracksToLabField(pool, activeField);
  } else if (config.sortMode === 'center-outward') {
    const activeSlots = Array.from({ length: pool.length }, (_, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      return {
        idx,
        dist: radialDistance(r, c, rows, cols),
        angle: Math.atan2(r - (rows - 1) / 2, c - (cols - 1) / 2),
      };
    });

    if (config.centerMode === 'anchor-color') {
      const anchorLab = rgbToOklab(hexToRgb(config.centerAnchorHex));
      const sortedByAnchor = [...pool].sort(
        (a, b) =>
          oklabDistanceSq(getTrackLab(a), anchorLab) -
          oklabDistanceSq(getTrackLab(b), anchorLab)
      );
      const slotsByCenter = [...activeSlots].sort((a, b) =>
        Math.abs(a.dist - b.dist) > 1e-4 ? a.dist - b.dist : a.angle - b.angle
      );
      ordered = new Array<Track>(pool.length);
      for (let i = 0; i < pool.length; i++) {
        ordered[slotsByCenter[i].idx] = sortedByAnchor[i];
      }
    } else {
      const scoreFn = (t: Track): number => {
        const p = t.colorProfile;
        if (!p) return 0;
        switch (config.centerMode) {
          case 'bright-to-dark':
            return -p.luminance;
          case 'dark-to-bright':
            return p.luminance;
          case 'vibrant-to-muted':
            return -p.chroma;
          default:
            return 0;
        }
      };

      const sortedTracks = [...pool].sort((a, b) => {
        const diff = scoreFn(a) - scoreFn(b);
        if (Math.abs(diff) > 1e-4) return diff;
        return (a.colorProfile?.hsl.h ?? 0) - (b.colorProfile?.hsl.h ?? 0);
      });

      const slotsByCenter = [...activeSlots].sort((a, b) =>
        Math.abs(a.dist - b.dist) > 1e-4 ? a.dist - b.dist : a.angle - b.angle
      );

      ordered = new Array<Track>(pool.length);
      for (let i = 0; i < pool.length; i++) {
        ordered[slotsByCenter[i].idx] = sortedTracks[i];
      }
    }
  }

  const cells = Array.from({ length: capacity }, (_, index) => ({
    index,
    row: Math.floor(index / cols),
    col: index % cols,
    track: ordered[index] ?? null,
  }));

  return {
    rows,
    cols,
    cells,
    usedTracksCount: ordered.length,
    totalAvailableTracks: included.length,
  };
}
