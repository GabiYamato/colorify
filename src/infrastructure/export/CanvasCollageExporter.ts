import type { ExportOptions, ICollageExporter } from '@/application/ports/ICollageExporter';
import type { CollageConfig, CollageGrid } from '@/domain/entities/Collage';
import { hexToRgb, relativeLuminance } from '@/domain/services/colorMath';
import { resizeYtmThumbnail } from '../youtube-music/ytmUrlParser';
import { loadSafeCorsImage } from '../color/CanvasColorExtractor';

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function computeExportTileSize(
  grid: CollageGrid,
  config: CollageConfig,
  targetLongEdgePx: number
): { tile: number; canvasW: number; canvasH: number } {
  const maxSpan = Math.max(1, grid.cols, grid.rows);
  const clampedTarget = Math.max(480, Math.min(12000, targetLongEdgePx));
  // Estimate padding & gap fraction so resulting long edge lands right near targetLongEdgePx
  const approxTile = Math.max(48, Math.round(clampedTarget / (maxSpan + 0.45)));
  const tile = Math.min(1024, approxTile);
  const scaleFactor = tile / 120;
  const gap = Math.round(config.gapPx * scaleFactor);
  const outerPad = config.showAeroFrame ? Math.round(tile * 0.22) : gap;
  const hasFooter = config.showAeroFrame && config.frameText.trim().length > 0;
  const footerH = hasFooter ? Math.round(tile * 0.28) : 0;

  const gridW = grid.cols * tile + Math.max(0, grid.cols - 1) * gap;
  const gridH = grid.rows * tile + Math.max(0, grid.rows - 1) * gap;
  return {
    tile,
    canvasW: gridW + outerPad * 2,
    canvasH: gridH + outerPad * 2 + footerH,
  };
}

export class CanvasCollageExporter implements ICollageExporter {
  async exportToBlob(
    grid: CollageGrid,
    config: CollageConfig,
    options: ExportOptions
  ): Promise<Blob> {
    const { tile, canvasW, canvasH } = computeExportTileSize(
      grid,
      config,
      options.targetLongEdgePx
    );
    const scaleFactor = tile / 120;
    const gap = Math.round(config.gapPx * scaleFactor);
    const radius = Math.round(config.cornerRadiusPx * scaleFactor);
    const outerPad = config.showAeroFrame ? Math.round(tile * 0.22) : gap;
    const trimmedFrameText = config.frameText.trim();
    const hasFooter = config.showAeroFrame && trimmedFrameText.length > 0;
    const footerH = hasFooter ? Math.round(tile * 0.28) : 0;

    const gridH = grid.rows * tile + Math.max(0, grid.rows - 1) * gap;

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize export canvas.');
    }

    ctx.fillStyle = config.backgroundHex || '#0b1829';
    ctx.fillRect(0, 0, canvasW, canvasH);

    if (config.showAeroFrame) {
      const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
      grad.addColorStop(0, 'rgba(245, 195, 225, 0.16)');
      grad.addColorStop(0.5, 'rgba(60, 125, 205, 0.14)');
      grad.addColorStop(1, 'rgba(130, 210, 255, 0.18)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    const fetchSize = tile > 544 ? 1024 : 544;
    const loadedImages = new Map<string, HTMLImageElement>();
    const cellToUrl = new Map<number, string>();

    const uniqueUrls = new Set<string>();
    for (const cell of grid.cells) {
      const raw = cell.track?.highResCoverUrl || cell.track?.coverUrl;
      if (!raw) continue;
      const sized = resizeYtmThumbnail(raw, fetchSize);
      cellToUrl.set(cell.index, sized);
      uniqueUrls.add(sized);
    }

    const urlList = Array.from(uniqueUrls);
    let cursor = 0;
    const worker = async () => {
      while (cursor < urlList.length) {
        const url = urlList[cursor++];
        try {
          const img = await loadSafeCorsImage(url);
          loadedImages.set(url, img);
        } catch {
          // fallback dominant color fills cell
        }
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(8, Math.max(1, urlList.length)) }, () => worker())
    );

    for (const cell of grid.cells) {
      const x = outerPad + cell.col * (tile + gap);
      const y = outerPad + cell.row * (tile + gap);

      ctx.save();
      drawRoundedRectPath(ctx, x, y, tile, tile, radius);
      ctx.clip();

      if (cell.track) {
        const url = cellToUrl.get(cell.index) || '';
        const img = loadedImages.get(url);
        if (img) {
          const w = img.naturalWidth || img.width;
          const h = img.naturalHeight || img.height;
          const minSide = Math.min(w, h);
          const sx = (w - minSide) / 2;
          const sy = (h - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, x, y, tile, tile);
        } else {
          ctx.fillStyle = cell.track.colorProfile?.dominantHex || '#1b3554';
          ctx.fillRect(x, y, tile, tile);
        }
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.fillRect(x, y, tile, tile);
      }
      ctx.restore();
    }

    if (hasFooter) {
      const isLightBackdrop =
        relativeLuminance(hexToRgb(config.backgroundHex || '#0b1829')) > 0.38;
      ctx.fillStyle = isLightBackdrop
        ? 'rgba(17, 24, 39, 0.92)'
        : 'rgba(255, 255, 255, 0.92)';
      ctx.font = `600 ${Math.max(14, Math.round(tile * 0.1))}px "Segoe UI", system-ui, sans-serif`;
      ctx.fillText(
        trimmedFrameText,
        outerPad,
        outerPad + gridH + Math.round(footerH * 0.68)
      );
    }

    const mime =
      options.format === 'jpeg'
        ? 'image/jpeg'
        : options.format === 'webp'
          ? 'image/webp'
          : 'image/png';

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Canvas export produced empty image.'));
            return;
          }
          resolve(blob);
        },
        mime,
        options.quality ?? 0.95
      );
    });
  }

  async downloadCollage(
    grid: CollageGrid,
    config: CollageConfig,
    options: ExportOptions
  ): Promise<void> {
    const blob = await this.exportToBlob(grid, config, options);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      options.filename ||
      `colorify-${config.sortMode}-${grid.cols}x${grid.rows}-${options.targetLongEdgePx}px.${options.format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}
