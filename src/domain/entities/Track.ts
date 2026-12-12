export interface RgbColor {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
}

export interface HslColor {
  h: number; // 0..360
  s: number; // 0..100
  l: number; // 0..100
}

export interface OklabColor {
  L: number; // 0..1
  a: number; // ~ -0.4..0.4
  b: number; // ~ -0.4..0.4
}

export interface ColorProfile {
  dominantRgb: RgbColor;
  averageRgb: RgbColor;
  vibrantRgb: RgbColor;
  dominantHex: string;
  hsl: HslColor;
  oklab: OklabColor;
  luminance: number; // 0..1
  chroma: number; // 0..~0.4
  warmth: number; // -1..1 (cool to warm)
  paletteHexes: string[];
}

export type MusicSourceType = 'playlist' | 'songs' | 'liked-songs' | 'search';

export interface MusicSource {
  id: string;
  type: MusicSourceType;
  title: string;
  subtitle?: string;
  url?: string;
  trackCount: number;
  importedAt: string;
}

export interface Track {
  id: string; // unique track instance id in workspace
  videoId: string;
  title: string;
  artist: string;
  album?: string;
  duration?: string;
  coverUrl: string;
  highResCoverUrl: string;
  sourceId: string;
  sourceTitle: string;
  included: boolean;
  colorProfile?: ColorProfile;
}
