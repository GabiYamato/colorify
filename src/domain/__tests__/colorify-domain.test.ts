import { describe, expect, it } from 'vitest';
import { DEFAULT_COLLAGE_CONFIG } from '../entities/Collage';
import type { RgbColor, Track } from '../entities/Track';
import { computeColorProfile, oklabToRgb, rgbToOklab } from '../services/colorMath';
import { buildSortedCollage } from '../services/collageSorter';
import { solveGridDimensions } from '../services/gridSolver';

function makeTrack(id: string, rgb: RgbColor): Track {
  return {
    id,
    videoId: id,
    title: `Song ${id}`,
    artist: 'Artist',
    coverUrl: `https://example.com/${id}.jpg`,
    highResCoverUrl: `https://example.com/${id}_hi.jpg`,
    sourceId: 'src-1',
    sourceTitle: 'Test Playlist',
    included: true,
    colorProfile: computeColorProfile(rgb, rgb, rgb, [rgb]),
  };
}

describe('colorMath', () => {
  it('roundtrips sRGB -> OKLab -> sRGB accurately', () => {
    const samples: RgbColor[] = [
      { r: 255, g: 0, b: 0 },
      { r: 0, g: 255, b: 120 },
      { r: 30, g: 90, b: 220 },
      { r: 245, g: 245, b: 245 },
    ];
    for (const c of samples) {
      const round = oklabToRgb(rgbToOklab(c));
      expect(Math.abs(round.r - c.r)).toBeLessThanOrEqual(2);
      expect(Math.abs(round.g - c.g)).toBeLessThanOrEqual(2);
      expect(Math.abs(round.b - c.b)).toBeLessThanOrEqual(2);
    }
  });
});

describe('solveGridDimensions', () => {
  it('solves square grids for 88 tracks', () => {
    expect(solveGridDimensions(88, 'square', '16:9', 10, 'preserve-all')).toEqual({
      rows: 10,
      cols: 10,
    });
    expect(solveGridDimensions(88, 'square', '16:9', 10, 'trim-to-fit')).toEqual({
      rows: 9,
      cols: 9,
    });
  });

  it('solves 16:9 rectangle grids with more columns than rows', () => {
    const dim = solveGridDimensions(88, 'rectangle', '16:9', 10, 'preserve-all');
    expect(dim.cols).toBeGreaterThan(dim.rows);
    expect(dim.rows * dim.cols).toBeGreaterThanOrEqual(88);
  });
});

describe('buildSortedCollage', () => {
  const tracks: Track[] = [
    makeTrack('dark', { r: 10, g: 15, b: 25 }),
    makeTrack('mid', { r: 120, g: 120, b: 130 }),
    makeTrack('bright', { r: 245, g: 245, b: 250 }),
    makeTrack('red', { r: 230, g: 40, b: 40 }),
    makeTrack('blue', { r: 30, g: 90, b: 240 }),
    makeTrack('green', { r: 40, g: 210, b: 80 }),
    makeTrack('gold', { r: 240, g: 200, b: 40 }),
    makeTrack('purple', { r: 160, g: 50, b: 220 }),
    makeTrack('cyan', { r: 40, g: 220, b: 230 }),
  ];

  it('sorts top-to-bottom by luminance descending', () => {
    const grid = buildSortedCollage(tracks, {
      ...DEFAULT_COLLAGE_CONFIG,
      sortMode: 'top-to-bottom',
      colorProperty: 'luminance',
    });
    const first = grid.cells[0].track!;
    const last = grid.cells[grid.cells.length - 1].track!;
    expect(first.colorProfile!.luminance).toBeGreaterThan(last.colorProfile!.luminance);
  });

  it('sorts bottom-to-top by luminance ascending', () => {
    const grid = buildSortedCollage(tracks, {
      ...DEFAULT_COLLAGE_CONFIG,
      sortMode: 'bottom-to-top',
      colorProperty: 'luminance',
    });
    const first = grid.cells[0].track!;
    const last = grid.cells[grid.cells.length - 1].track!;
    expect(first.colorProfile!.luminance).toBeLessThan(last.colorProfile!.luminance);
  });

  it('places brightest track in center cell in center-outward bright-to-dark mode', () => {
    const grid = buildSortedCollage(tracks, {
      ...DEFAULT_COLLAGE_CONFIG,
      shape: 'square',
      sortMode: 'center-outward',
      centerMode: 'bright-to-dark',
    });
    const centerCell = grid.cells.find((c) => c.row === 1 && c.col === 1);
    expect(centerCell?.track?.id).toBe('bright');
  });

  it('matches gradient target field cleanly in gradient mode', () => {
    const grid = buildSortedCollage(tracks, {
      ...DEFAULT_COLLAGE_CONFIG,
      sortMode: 'gradient',
      gradientPreset: 'daylight-to-midnight',
      gradientAngleDeg: 90,
    });
    const topL = grid.cells[0].track!.colorProfile!.oklab.L;
    const bottomL = grid.cells[8].track!.colorProfile!.oklab.L;
    expect(topL).toBeGreaterThan(bottomL);
  });

  it('supports custom multi-stop gradients (start + mid + end)', () => {
    const grid = buildSortedCollage(tracks, {
      ...DEFAULT_COLLAGE_CONFIG,
      sortMode: 'gradient',
      gradientPreset: 'custom-multi',
      gradientStops: ['#ff0000', '#00ff00', '#0000ff'],
      gradientAngleDeg: 0,
    });
    expect(grid.cells.filter((c) => c.track !== null)).toHaveLength(9);
  });

  it('respects custom track order ids', () => {
    const customIds = ['cyan', 'purple', 'red'];
    const grid = buildSortedCollage(
      tracks,
      { ...DEFAULT_COLLAGE_CONFIG, sortMode: 'custom' },
      customIds
    );
    expect(grid.cells[0].track?.id).toBe('cyan');
    expect(grid.cells[1].track?.id).toBe('purple');
    expect(grid.cells[2].track?.id).toBe('red');
  });
});
