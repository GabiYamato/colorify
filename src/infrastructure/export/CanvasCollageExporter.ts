import type { ExportOptions, ICollageExporter } from '@/application/ports/ICollageExporter';
import type { CollageConfig, CollageGrid } from '@/domain/entities/Collage';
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

export class CanvasCollageExporter implements ICollageExporter {
  async exportToBlob(
    grid: CollageGrid,
    config: CollageConfig,
    options: ExportOptions
  ): Promise<Blob> {
    const tile = Math.max(64, Math.min(600, options.tileSizePx));
    const scaleFactor = tile / 120;
    const gap = Math.round(config.gapPx * scaleFactor);
    const radius = Math.round(config.cornerRadiusPx * scaleFactor);
    const outerPad = config.showAeroFrame ? Math.round(tile * 0.22) : gap;

    const gridW = grid.cols * tile + Math.max(0, grid.cols - 1) * gap;
    const gridH = grid.rows * tile + Math.max(0, grid.rows - 1) * gap;
    const footerH = config.showAeroFrame ? Math.round(tile * 0.28) : 0;

    const canvasW = gridW + outerPad * 2;
    const canvasH = gridH + outerPad * 2 + footerH;

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize export canvas.');
    }

    // Background
    ctx.fillStyle = config.backgroundHex || '#0b1829';
    ctx.fillRect(0, 0, canvasW, canvasH);

    if (config.showAeroFrame) {
      const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
      grad.addColorStop(0, 'rgba(130, 210, 255, 0.24)');
      grad.addColorStop(0.5, 'rgba(30, 80, 150, 0.14)');
      grad.addColorStop(1, 'rgba(90, 230, 210, 0.2)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    // Load all images concurrently in batches
    const loadedImages = new Map<string, HTMLImageElement>();
    const uniqueUrls = Array.from(
      new Set(
        grid.cells
          .map((c) => c.track?.highResCoverUrl || c.track?.coverUrl)
          .filter((u): u is string => Boolean(u))
      )
    );

    let cursor = 0;
    const worker = async () => {
      while (cursor < uniqueUrls.length) {
        const url = uniqueUrls[cursor++];
        try {
          const img = await loadSafeCorsImage(url);
          loadedImages.set(url, img);
        } catch {
          // fallback color cell will be drawn
        }
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(8, Math.max(1, uniqueUrls.length)) }, () => worker())
    );

    // Draw each cell
    for (const cell of grid.cells) {
      const x = outerPad + cell.col * (tile + gap);
      const y = outerPad + cell.row * (tile + gap);

      ctx.save();
      drawRoundedRectPath(ctx, x, y, tile, tile, radius);
      ctx.clip();

      if (cell.track) {
        const url = cell.track.highResCoverUrl || cell.track.coverUrl;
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

    if (config.showAeroFrame) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = `600 ${Math.max(14, Math.round(tile * 0.1))}px "Segoe UI", system-ui, sans-serif`;
      ctx.fillText(
        `COLORIFY  •  ${grid.usedTracksCount} TRACKS  (${grid.cols}×${grid.rows})`,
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
      `colorify-${config.sortMode}-${grid.cols}x${grid.rows}.${options.format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}
