'use client';

import * as React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Compass,
  Grid,
  Hand,
  Palette,
  Plus,
  RectangleHorizontal,
  Shuffle,
  Square,
  X,
} from 'lucide-react';
import type { CollageConfig } from '@/domain/entities/Collage';
import { getGradientStopHexes } from '@/domain/services/collageSorter';
import { solveGridDimensions } from '@/domain/services/gridSolver';
import type {
  CenterMode,
  ColorProperty,
  GradientPreset,
  GridFillPolicy,
  RectangleAspect,
  SortMode,
} from '@/domain/value-objects/CollageTypes';
import {
  AeroWindow,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  type DesktopWindowRect,
} from '@/shared';

interface SortControlsPanelProps {
  config: CollageConfig;
  onUpdateConfig: (patch: Partial<CollageConfig>) => void;
  onShuffleCustom: () => void;
  trackCount: number;
  sharpCorners: boolean;
  onToggleSharpCorners: (val: boolean) => void;

  // Desktop window props
  desktopMode: boolean;
  rect: DesktopWindowRect;
  zIndex: number;
  isActive: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  onFocus: () => void;
  onMove: (x: number, y: number) => void;
  onSetRect: (rect: DesktopWindowRect) => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
}

const SORT_OPTIONS: Array<{
  id: SortMode;
  label: string;
  desc: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'top-to-bottom',
    label: 'Top → Bottom',
    desc: 'Rows cascading downward',
    icon: <ArrowDown className="h-3.5 w-3.5" />,
  },
  {
    id: 'bottom-to-top',
    label: 'Bottom → Top',
    desc: 'Color flow upward',
    icon: <ArrowUp className="h-3.5 w-3.5" />,
  },
  {
    id: 'gradient',
    label: '2D Gradient',
    desc: 'OKLab 2D color field',
    icon: <Palette className="h-3.5 w-3.5" />,
  },
  {
    id: 'center-outward',
    label: 'Center → Outward',
    desc: 'Radial from center',
    icon: <Compass className="h-3.5 w-3.5" />,
  },
  {
    id: 'custom',
    label: 'Custom Drag',
    desc: 'Drag & swap any cover',
    icon: <Hand className="h-3.5 w-3.5" />,
  },
];

const RECT_ASPECTS: Array<{ id: RectangleAspect; label: string }> = [
  { id: '16:9', label: '16:9 Wide' },
  { id: '16:10', label: '16:10 Laptop' },
  { id: '4:3', label: '4:3 Classic' },
  { id: '3:2', label: '3:2 Photo' },
  { id: '21:9', label: '21:9 Ultrawide' },
  { id: '2:3', label: '2:3 Portrait' },
  { id: '9:16', label: '9:16 Tall' },
  { id: 'custom-cols', label: 'Custom Cols' },
];

const BACKDROP_PRESETS = ['#0b1829', '#000000', '#ffffff', '#2b1724', '#f7e6ef'];

export function SortControlsPanel({
  config,
  onUpdateConfig,
  onShuffleCustom,
  trackCount,
  sharpCorners,
  onToggleSharpCorners,
  desktopMode,
  rect,
  zIndex,
  isActive,
  isMinimized,
  isMaximized,
  onFocus,
  onMove,
  onSetRect,
  onMinimize,
  onToggleMaximize,
}: SortControlsPanelProps) {
  const activeStops = getGradientStopHexes(
    config.gradientPreset,
    config.gradientStops
  );

  const previewCss =
    config.gradientPreset === 'rainbow-matrix'
      ? 'linear-gradient(90deg, #ff4d6d, #ffb703, #38b000, #00b4d8, #7209b7)'
      : `linear-gradient(${config.gradientAngleDeg}deg, ${activeStops.join(', ')})`;

  const updateStop = (index: number, hex: string) => {
    const next = [...config.gradientStops];
    next[index] = hex;
    onUpdateConfig({ gradientPreset: 'custom-multi', gradientStops: next });
  };

  const addMidColor = () => {
    const next = [...config.gradientStops];
    const insertAt = Math.max(1, next.length - 1);
    next.splice(insertAt, 0, '#f472b6');
    onUpdateConfig({ gradientPreset: 'custom-multi', gradientStops: next });
  };

  const removeMidColor = (index: number) => {
    if (config.gradientStops.length <= 2) return;
    const next = config.gradientStops.filter((_, i) => i !== index);
    onUpdateConfig({ gradientPreset: 'custom-multi', gradientStops: next });
  };

  const squareDim = solveGridDimensions(
    trackCount,
    'square',
    config.aspectRatio,
    config.customColumns,
    config.fillPolicy
  );

  return (
    <AeroWindow
      title="Grid & Color Sorting"
      iconSrc="/icons/graphics.svg"
      desktopMode={desktopMode}
      rect={rect}
      minWidth={220}
      minHeight={160}
      zIndex={zIndex}
      isActive={isActive}
      isMinimized={isMinimized}
      isMaximized={isMaximized}
      onFocus={onFocus}
      onMove={onMove}
      onSetRect={onSetRect}
      onMinimize={onMinimize}
      onToggleMaximize={onToggleMaximize}
    >
      <div className="space-y-3">
        {/* GRID SHAPE & CLOSEST ASPECT */}
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-900">
            <Grid className="h-3.5 w-3.5 text-[#8c4373]" />
            Collage Shape &amp; Closest Grid Fit
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <Button
              variant={config.shape === 'square' ? 'primary' : 'aero'}
              size="sm"
              onClick={() => onUpdateConfig({ shape: 'square' })}
            >
              <Square className="h-3.5 w-3.5" />
              Square ({squareDim.cols}×{squareDim.rows})
            </Button>
            <Button
              variant={config.shape === 'rectangle' ? 'primary' : 'aero'}
              size="sm"
              onClick={() => onUpdateConfig({ shape: 'rectangle' })}
            >
              <RectangleHorizontal className="h-3.5 w-3.5" />
              Rectangle
            </Button>
          </div>

          {config.shape === 'rectangle' ? (
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              <div>
                <span className="mb-0.5 block text-[10.5px] text-slate-700">
                  Grid Aspect
                </span>
                <Select
                  value={config.aspectRatio}
                  onValueChange={(v) =>
                    onUpdateConfig({ aspectRatio: v as RectangleAspect })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RECT_ASPECTS.map((a) => {
                      const d = solveGridDimensions(
                        trackCount,
                        'rectangle',
                        a.id,
                        config.customColumns,
                        config.fillPolicy
                      );
                      return (
                        <SelectItem key={a.id} value={a.id}>
                          {a.label} ({d.cols}×{d.rows})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <span className="mb-0.5 block text-[10.5px] text-slate-700">
                  Grid Fill
                </span>
                <Select
                  value={config.fillPolicy}
                  onValueChange={(v) =>
                    onUpdateConfig({ fillPolicy: v as GridFillPolicy })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="preserve-all">Keep All</SelectItem>
                    <SelectItem value="trim-to-fit">Trim to Fit</SelectItem>
                    <SelectItem value="repeat-to-fill">Repeat Fill</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : (
            <div>
              <span className="mb-0.5 block text-[10.5px] text-slate-700">
                Square Fit Mode
              </span>
              <Select
                value={config.fillPolicy}
                onValueChange={(v) =>
                  onUpdateConfig({ fillPolicy: v as GridFillPolicy })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="preserve-all">Keep All Songs</SelectItem>
                  <SelectItem value="trim-to-fit">Trim to Exact Square (N×N)</SelectItem>
                  <SelectItem value="repeat-to-fill">Repeat to Fill Square</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {config.shape === 'rectangle' && config.aspectRatio === 'custom-cols' && (
            <div className="space-y-1 pt-0.5">
              <div className="flex justify-between text-[11px] text-slate-700">
                <span>Columns</span>
                <span className="font-semibold">{config.customColumns}</span>
              </div>
              <Slider
                min={2}
                max={Math.max(16, Math.min(30, trackCount || 16))}
                step={1}
                value={[config.customColumns]}
                onValueChange={([v]) => onUpdateConfig({ customColumns: v })}
              />
            </div>
          )}
        </div>

        {/* SORT MODE */}
        <div className="space-y-1.5 border-t border-[#d6c5d3] pt-2.5">
          <label className="block text-[11px] font-semibold text-slate-900">
            Color Sorting Algorithm
          </label>
          <div className="grid grid-cols-1 gap-1">
            {SORT_OPTIONS.map((opt) => {
              const active = config.sortMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateConfig({ sortMode: opt.id })}
                  className={`flex items-center gap-2 border px-2 py-1 text-left cursor-pointer ${
                    active ? 'aero-btn-primary' : 'aero-btn'
                  }`}
                >
                  <span className="shrink-0">{opt.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold leading-tight">
                      {opt.label}
                    </div>
                    <div
                      className={`text-[10px] leading-tight ${
                        active ? 'text-pink-100' : 'text-slate-600'
                      }`}
                    >
                      {opt.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* MODE-SPECIFIC PARAMETERS */}
        {(config.sortMode === 'top-to-bottom' || config.sortMode === 'bottom-to-top') && (
          <div className="space-y-1 border border-[#b59eb0] bg-white p-2">
            <span className="block text-[10.5px] font-semibold text-slate-800">
              Sort Axis Metric
            </span>
            <Select
              value={config.colorProperty}
              onValueChange={(v) =>
                onUpdateConfig({ colorProperty: v as ColorProperty })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hue">Hue Rainbow Spectrum</SelectItem>
                <SelectItem value="luminance">Brightness (Light ↔ Dark)</SelectItem>
                <SelectItem value="saturation">Vibrancy / Saturation</SelectItem>
                <SelectItem value="warmth">Temperature (Warm ↔ Cool)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {config.sortMode === 'gradient' && (
          <div className="space-y-2 border border-[#b59eb0] bg-white p-2">
            <div>
              <span className="mb-1 block text-[10.5px] font-semibold text-slate-800">
                Gradient Palette
              </span>
              <Select
                value={config.gradientPreset}
                onValueChange={(v) => {
                  const preset = v as GradientPreset;
                  if (preset === 'custom-multi') {
                    onUpdateConfig({
                      gradientPreset: preset,
                      gradientStops:
                        config.gradientStops.length >= 2
                          ? config.gradientStops
                          : ['#ff7b54', '#f472b6', '#1b6ca8'],
                    });
                  } else {
                    onUpdateConfig({ gradientPreset: preset });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sunset-to-ocean">Sunset → Ocean</SelectItem>
                  <SelectItem value="sakura-dusk">Sakura → Dusk</SelectItem>
                  <SelectItem value="rainbow-matrix">2D Rainbow Matrix</SelectItem>
                  <SelectItem value="daylight-to-midnight">
                    Daylight → Midnight
                  </SelectItem>
                  <SelectItem value="aurora-glass">Aero Aurora</SelectItem>
                  <SelectItem value="custom-multi">
                    Custom (Start / Mid / End)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Live Palette Preview Strip */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-600">
                <span>Palette Preview</span>
                {config.gradientPreset !== 'custom-multi' && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateConfig({
                        gradientPreset: 'custom-multi',
                        gradientStops: getGradientStopHexes(
                          config.gradientPreset,
                          config.gradientStops
                        ),
                      })
                    }
                    className="text-[10px] underline text-[#7d3666] cursor-pointer"
                  >
                    Customize stops
                  </button>
                )}
              </div>
              <div
                className="h-5 w-full border border-slate-500/70 shadow-inner"
                style={{ background: previewCss }}
              />
            </div>

            {config.gradientPreset === 'custom-multi' && (
              <div className="space-y-1.5 border-t border-[#e0d2de] pt-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold text-slate-800">
                    Gradient Stops ({config.gradientStops.length})
                  </span>
                  <button
                    type="button"
                    onClick={addMidColor}
                    className="aero-btn inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    Add Mid
                  </button>
                </div>

                <div className="space-y-1">
                  {config.gradientStops.map((hex, idx) => {
                    const isStart = idx === 0;
                    const isEnd = idx === config.gradientStops.length - 1;
                    const label = isStart
                      ? 'Start'
                      : isEnd
                        ? 'End'
                        : `Mid ${idx}`;
                    return (
                      <div
                        key={`stop-${idx}`}
                        className="flex items-center justify-between gap-2 border border-[#d6c5d3] bg-[#fbf7fa] px-2 py-0.5 text-[10.5px]"
                      >
                        <span className="font-medium text-slate-700 w-10">
                          {label}
                        </span>
                        <input
                          type="color"
                          value={hex}
                          onChange={(e) => updateStop(idx, e.target.value)}
                          onInput={(e) =>
                            updateStop(idx, (e.target as HTMLInputElement).value)
                          }
                          className="h-4 w-7 cursor-pointer border border-slate-400 bg-transparent p-0"
                        />
                        <span className="font-mono text-[10px] text-slate-600 flex-1">
                          {hex}
                        </span>
                        {!isStart && !isEnd && (
                          <button
                            type="button"
                            onClick={() => removeMidColor(idx)}
                            title="Remove mid color"
                            className="p-0.5 text-slate-500 hover:text-red-700 cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {config.gradientPreset !== 'rainbow-matrix' && (
              <div className="space-y-1">
                <div className="flex justify-between text-[10.5px] text-slate-700">
                  <span>Gradient Angle</span>
                  <span className="font-semibold">{config.gradientAngleDeg}°</span>
                </div>
                <Slider
                  min={0}
                  max={360}
                  step={15}
                  value={[config.gradientAngleDeg]}
                  onValueChange={([v]) => onUpdateConfig({ gradientAngleDeg: v })}
                />
              </div>
            )}
          </div>
        )}

        {config.sortMode === 'center-outward' && (
          <div className="space-y-2 border border-[#b59eb0] bg-white p-2">
            <div>
              <span className="mb-1 block text-[10.5px] font-semibold text-slate-800">
                Radial Flow
              </span>
              <Select
                value={config.centerMode}
                onValueChange={(v) =>
                  onUpdateConfig({ centerMode: v as CenterMode })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bright-to-dark">
                    Bright Center → Dark Edges
                  </SelectItem>
                  <SelectItem value="dark-to-bright">
                    Dark Center → Bright Edges
                  </SelectItem>
                  <SelectItem value="vibrant-to-muted">
                    Vibrant Center → Muted Edges
                  </SelectItem>
                  <SelectItem value="anchor-color">
                    Custom Center Color Match
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {config.centerMode === 'anchor-color' && (
              <label className="flex items-center justify-between border border-[#b59eb0] bg-[#fcf7fa] px-2 py-1 text-[11px]">
                <span>Center Anchor Color</span>
                <input
                  type="color"
                  value={config.centerAnchorHex}
                  onChange={(e) =>
                    onUpdateConfig({ centerAnchorHex: e.target.value })
                  }
                  onInput={(e) =>
                    onUpdateConfig({
                      centerAnchorHex: (e.target as HTMLInputElement).value,
                    })
                  }
                  className="h-4 w-7 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            )}
          </div>
        )}

        {config.sortMode === 'custom' && (
          <div className="space-y-1.5 border border-[#b59eb0] bg-white p-2">
            <p className="text-[10.5px] text-slate-700">
              Drag any album cover onto another tile to swap positions.
            </p>
            <Button
              variant="aero"
              size="sm"
              className="w-full"
              onClick={onShuffleCustom}
              disabled={trackCount < 2}
            >
              <Shuffle className="h-3.5 w-3.5" />
              Shuffle Order
            </Button>
          </div>
        )}

        {/* VISUAL STYLING & CORNERS */}
        <div className="space-y-2 border-t border-[#d6c5d3] pt-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-800">
              Rounded UI &amp; Cover Corners
            </span>
            <Switch
              checked={!sharpCorners}
              onCheckedChange={(rounded) => {
                onToggleSharpCorners(!rounded);
                onUpdateConfig({ cornerRadiusPx: rounded ? 6 : 0 });
              }}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-slate-700">
              <span>Tile Spacing</span>
              <span className="font-semibold">{config.gapPx}px</span>
            </div>
            <Slider
              min={0}
              max={16}
              step={1}
              value={[config.gapPx]}
              onValueChange={([v]) => onUpdateConfig({ gapPx: v })}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-slate-700">
              <span>Tile Corner Radius</span>
              <span className="font-semibold">{config.cornerRadiusPx}px</span>
            </div>
            <Slider
              min={0}
              max={20}
              step={1}
              value={[config.cornerRadiusPx]}
              onValueChange={([v]) => onUpdateConfig({ cornerRadiusPx: v })}
            />
          </div>

          {/* Canvas Backdrop (Color Picker + Hex + Presets) */}
          <div className="space-y-1.5 pt-0.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-800">Canvas Backdrop</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={config.backgroundHex}
                  onChange={(e) =>
                    onUpdateConfig({ backgroundHex: e.target.value })
                  }
                  onInput={(e) =>
                    onUpdateConfig({
                      backgroundHex: (e.target as HTMLInputElement).value,
                    })
                  }
                  className="h-6 w-8 cursor-pointer border border-slate-500 bg-transparent p-0"
                />
                <Input
                  value={config.backgroundHex}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^#[0-9a-fA-F]{0,6}$/.test(val)) {
                      onUpdateConfig({ backgroundHex: val });
                    }
                  }}
                  className="h-6 w-20 font-mono text-[10.5px]"
                />
              </div>
            </div>
            <div className="flex items-center gap-1">
              {BACKDROP_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onUpdateConfig({ backgroundHex: hex })}
                  title={`Backdrop ${hex}`}
                  className={`h-4 flex-1 border cursor-pointer ${
                    config.backgroundHex.toLowerCase() === hex
                      ? 'border-pink-600 ring-1 ring-pink-400'
                      : 'border-slate-400'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-800">
              Include Frame in Export
            </span>
            <Switch
              checked={config.showAeroFrame}
              onCheckedChange={(v) => onUpdateConfig({ showAeroFrame: v })}
            />
          </div>

          {config.showAeroFrame && (
            <div className="space-y-1">
              <span className="block text-[10.5px] text-slate-700">
                Frame Text (leave empty to hide)
              </span>
              <Input
                value={config.frameText}
                onChange={(e) => onUpdateConfig({ frameText: e.target.value })}
                placeholder="Type custom collage caption..."
              />
            </div>
          )}
        </div>
      </div>
    </AeroWindow>
  );
}
