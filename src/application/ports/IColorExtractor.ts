import type { ColorProfile } from '@/domain/entities/Track';

export interface IColorExtractor {
  extractFromImageUrl(imageUrl: string): Promise<ColorProfile>;
}
