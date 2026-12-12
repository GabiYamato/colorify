import type { CollageConfig, CollageGrid } from '@/domain/entities/Collage';

export interface ExportOptions {
  format: 'png' | 'jpeg' | 'webp';
  targetLongEdgePx: number;
  quality?: number;
  filename?: string;
}

export interface ICollageExporter {
  exportToBlob(grid: CollageGrid, config: CollageConfig, options: ExportOptions): Promise<Blob>;
  downloadCollage(grid: CollageGrid, config: CollageConfig, options: ExportOptions): Promise<void>;
}
