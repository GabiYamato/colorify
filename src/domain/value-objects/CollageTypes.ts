export type SortMode =
  | 'top-to-bottom'
  | 'bottom-to-top'
  | 'gradient'
  | 'center-outward'
  | 'custom';

export type GridShape = 'square' | 'rectangle';

export type RectangleAspect = '16:9' | '4:3' | '3:2' | '2:3' | '9:16' | 'custom-cols';

export type ColorProperty = 'hue' | 'luminance' | 'saturation' | 'warmth';

export type GradientPreset =
  | 'sunset-to-ocean'
  | 'rainbow-matrix'
  | 'daylight-to-midnight'
  | 'aurora-glass'
  | 'custom-two-tone';

export type CenterMode =
  | 'bright-to-dark'
  | 'dark-to-bright'
  | 'vibrant-to-muted'
  | 'anchor-color';

export type GridFillPolicy = 'preserve-all' | 'trim-to-fit' | 'repeat-to-fill';
