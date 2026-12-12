import type { IColorExtractor } from '@/application/ports/IColorExtractor';
import type { ColorProfile, RgbColor } from '@/domain/entities/Track';
import { computeColorProfile, rgbToHsl } from '@/domain/services/colorMath';

function loadImageWithCors(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Image load failed: ${url}`));
    img.src = url;
  });
}

export async function loadSafeCorsImage(url: string): Promise<HTMLImageElement> {
  try {
    return await loadImageWithCors(url);
  } catch {
    const proxied = `/api/image-proxy?url=${encodeURIComponent(url)}`;
    return await loadImageWithCors(proxied);
  }
}

interface ColorBucket {
  count: number;
  score: number;
  rSum: number;
  gSum: number;
  bSum: number;
}

export class CanvasColorExtractor implements IColorExtractor {
  private readonly cache = new Map<string, ColorProfile>();

  async extractFromImageUrl(imageUrl: string): Promise<ColorProfile> {
    const cached = this.cache.get(imageUrl);
    if (cached) return cached;

    const img = await loadSafeCorsImage(imageUrl);
    const size = 48;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context.');
    }

    // Center-crop square so widescreen thumbnails don't skew color with black letterbox bars
    const srcMin = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
    const sx = ((img.naturalWidth || img.width) - srcMin) / 2;
    const sy = ((img.naturalHeight || img.height) - srcMin) / 2;
    ctx.drawImage(img, sx, sy, srcMin, srcMin, 0, 0, size, size);

    const { data } = ctx.getImageData(0, 0, size, size);
    const buckets = new Map<number, ColorBucket>();

    let avgR = 0;
    let avgG = 0;
    let avgB = 0;
    let totalWeight = 0;

    let bestVibrantRgb: RgbColor = { r: 120, g: 140, b: 170 };
    let bestVibrantScore = -1;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4;
        const a = data[i + 3];
        if (a < 128) continue;

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Gentle center spatial weight
        const dx = (x - size / 2) / (size / 2);
        const dy = (y - size / 2) / (size / 2);
        const spatialWeight = 1.25 - 0.35 * Math.min(1, Math.hypot(dx, dy));

        avgR += r * spatialWeight;
        avgG += g * spatialWeight;
        avgB += b * spatialWeight;
        totalWeight += spatialWeight;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const chroma = (max - min) / 255;
        const lum = (max + min) / 510;

        // Avoid pure black/white border overpowering colorful album art, yet preserve monochrome covers
        const extremePenalty = lum < 0.06 || lum > 0.94 ? 0.35 : 1;
        const pixelScore = spatialWeight * (0.45 + chroma * 2.4) * extremePenalty;

        const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
        const existing = buckets.get(key);
        if (existing) {
          existing.count += 1;
          existing.score += pixelScore;
          existing.rSum += r;
          existing.gSum += g;
          existing.bSum += b;
        } else {
          buckets.set(key, {
            count: 1,
            score: pixelScore,
            rSum: r,
            gSum: g,
            bSum: b,
          });
        }

        const hsl = rgbToHsl({ r, g, b });
        const vibrancy =
          (hsl.s / 100) * (1 - Math.abs(hsl.l / 100 - 0.5) * 1.4) * spatialWeight;
        if (vibrancy > bestVibrantScore) {
          bestVibrantScore = vibrancy;
          bestVibrantRgb = { r, g, b };
        }
      }
    }

    const averageRgb: RgbColor =
      totalWeight > 0
        ? {
            r: Math.round(avgR / totalWeight),
            g: Math.round(avgG / totalWeight),
            b: Math.round(avgB / totalWeight),
          }
        : { r: 100, g: 120, b: 140 };

    const sortedBuckets = [...buckets.values()].sort((a, b) => b.score - a.score);
    const toRgb = (b: ColorBucket): RgbColor => ({
      r: Math.round(b.rSum / b.count),
      g: Math.round(b.gSum / b.count),
      b: Math.round(b.bSum / b.count),
    });

    const dominantRgb = sortedBuckets[0] ? toRgb(sortedBuckets[0]) : averageRgb;

    // Select up to 5 perceptually separated palette colors
    const palette: RgbColor[] = [];
    for (const bucket of sortedBuckets) {
      const candidate = toRgb(bucket);
      const tooClose = palette.some(
        (p) =>
          Math.abs(p.r - candidate.r) +
            Math.abs(p.g - candidate.g) +
            Math.abs(p.b - candidate.b) <
          52
      );
      if (!tooClose) {
        palette.push(candidate);
        if (palette.length >= 5) break;
      }
    }
    if (palette.length === 0) palette.push(dominantRgb);

    const profile = computeColorProfile(
      dominantRgb,
      averageRgb,
      bestVibrantRgb,
      palette
    );
    this.cache.set(imageUrl, profile);
    return profile;
  }
}
