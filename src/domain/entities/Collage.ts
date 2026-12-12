import type { Track } from './Track';
import type {
  CenterMode,
  ColorProperty,
  GradientPreset,
  GridFillPolicy,
  GridShape,
  RectangleAspect,
  SortMode,
} from '../value-objects/CollageTypes';

export interface CollageConfig {
  shape: GridShape;
  aspectRatio: RectangleAspect;
  customColumns: number;
  fillPolicy: GridFillPolicy;
  sortMode: SortMode;
  colorProperty: ColorProperty;
  gradientPreset: GradientPreset;
  gradientStops: string[]; // [start, ...mids, end]
  gradientAngleDeg: number;
  centerMode: CenterMode;
  centerAnchorHex: string;
  gapPx: number;
  cornerRadiusPx: number;
  backgroundHex: string;
  showAeroFrame: boolean;
  frameText: string;
}

export interface CollageCell {
  index: number;
  row: number;
  col: number;
  track: Track | null;
}

export interface CollageGrid {
  rows: number;
  cols: number;
  cells: CollageCell[];
  usedTracksCount: number;
  totalAvailableTracks: number;
}

export const DEFAULT_COLLAGE_CONFIG: CollageConfig = {
  shape: 'square',
  aspectRatio: '16:9',
  customColumns: 10,
  fillPolicy: 'preserve-all',
  sortMode: 'top-to-bottom',
  colorProperty: 'hue',
  gradientPreset: 'sunset-to-ocean',
  gradientStops: ['#ff7b54', '#f472b6', '#1b6ca8'],
  gradientAngleDeg: 135,
  centerMode: 'bright-to-dark',
  centerAnchorHex: '#f472b6',
  gapPx: 4,
  cornerRadiusPx: 0,
  backgroundHex: '#0b1829',
  showAeroFrame: true,
  frameText: 'My Playlist Collage',
};
