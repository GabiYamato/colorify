'use client';

import * as React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Compass,
  Grid,
  Hand,
  Palette,
  RectangleHorizontal,
  Shuffle,
  SlidersHorizontal,
  Square,
} from 'lucide-react';
import type { CollageConfig } from '@/domain/entities/Collage';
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
  onResize: (w: number, h: number) => void;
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
  onResize,
  onMinimize,
  onToggleMaximize,
}: SortControlsPanelProps) {
  return (
    <AeroWindow
      title="Grid & Color Sorting"
      icon={<SlidersHorizontal className="h-3.5 w-3.5" />}
      desktopMode={desktopMode}
      rect={rect}
      minWidth={290}
      minHeight={260}
      zIndex={zIndex}
      isActive={isActive}
      isMinimized={isMinimized}
      isMaximized={isMaximized}
      onFocus={onFocus}
      onMove={onMove}
      onResize={onResize}
      onMinimize={onMinimize}
      onToggleMaximize={onToggleMaximize}
    >
      <div className="space-y-3">
        {/* GRID SHAPE */}
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-900">
            <Grid className="h-3.5 w-3.5 text-[#1759a8]" />
            Collage Shape
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <Button
              variant={config.shape === 'square' ? 'primary' : 'aero'}
              size="sm"
              onClick={() => onUpdateConfig({ shape: 'square' })}
            >
              <Square className="h-3.5 w-3.5" />
              Square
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
                  Aspect Ratio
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
                    <SelectItem value="16:9">16:9 Wide</SelectItem>
                    <SelectItem value="4:3">4:3 Classic</SelectItem>
                    <SelectItem value="3:2">3:2 Photo</SelectItem>
                    <SelectItem value="2:3">2:3 Portrait</SelectItem>
                    <SelectItem value="9:16">9:16 Tall</SelectItem>
                    <SelectItem value="custom-cols">Custom Cols</SelectItem>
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
        <div className="space-y-1.5 border-t border-[#c3d0de] pt-2.5">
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
                        active ? 'text-sky-100' : 'text-slate-600'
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
          <div className="space-y-1 border border-[#9eb3c8] bg-white p-2">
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
          <div className="space-y-2 border border-[#9eb3c8] bg-white p-2">
            <div>
              <span className="mb-1 block text-[10.5px] font-semibold text-slate-800">
                Gradient Palette Target
              </span>
              <Select
                value={config.gradientPreset}
                onValueChange={(v) =>
                  onUpdateConfig({ gradientPreset: v as GradientPreset })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sunset-to-ocean">Sunset → Ocean</SelectItem>
                  <SelectItem value="rainbow-matrix">2D Rainbow Matrix</SelectItem>
                  <SelectItem value="daylight-to-midnight">
                    Daylight → Midnight
                  </SelectItem>
                  <SelectItem value="aurora-glass">Aero Aurora</SelectItem>
                  <SelectItem value="custom-two-tone">Custom Two-Tone</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {config.gradientPreset === 'custom-two-tone' && (
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center justify-between border border-[#9eb3c8] bg-[#f6f9fc] px-2 py-1 text-[10.5px]">
                  <span>Start</span>
                  <input
                    type="color"
                    value={config.gradientStartHex}
                    onChange={(e) =>
                      onUpdateConfig({ gradientStartHex: e.target.value })
                    }
                    className="h-4 w-6 cursor-pointer border-0 bg-transparent p-0"
                  />
                </label>
                <label className="flex items-center justify-between border border-[#9eb3c8] bg-[#f6f9fc] px-2 py-1 text-[10.5px]">
                  <span>End</span>
                  <input
                    type="color"
                    value={config.gradientEndHex}
                    onChange={(e) =>
                      onUpdateConfig({ gradientEndHex: e.target.value })
                    }
                    className="h-4 w-6 cursor-pointer border-0 bg-transparent p-0"
                  />
                </label>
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
          <div className="space-y-2 border border-[#9eb3c8] bg-white p-2">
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
              <label className="flex items-center justify-between border border-[#9eb3c8] bg-[#f6f9fc] px-2 py-1 text-[11px]">
                <span>Center Anchor Color</span>
                <input
                  type="color"
                  value={config.centerAnchorHex}
                  onChange={(e) =>
                    onUpdateConfig({ centerAnchorHex: e.target.value })
                  }
                  className="h-4 w-7 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            )}
          </div>
        )}

        {config.sortMode === 'custom' && (
          <div className="space-y-1.5 border border-[#9eb3c8] bg-white p-2">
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
        <div className="space-y-2 border-t border-[#c3d0de] pt-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-800">
              Rounded UI & Cover Corners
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

          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-800">Canvas Backdrop</span>
            <input
              type="color"
              value={config.backgroundHex}
              onChange={(e) => onUpdateConfig({ backgroundHex: e.target.value })}
              className="h-5 w-8 cursor-pointer border border-slate-500 bg-transparent p-0"
            />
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
        </div>
      </div>
    </AeroWindow>
  );
}
