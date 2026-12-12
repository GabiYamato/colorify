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
} from '@/shared';

interface SortControlsPanelProps {
  config: CollageConfig;
  onUpdateConfig: (patch: Partial<CollageConfig>) => void;
  onShuffleCustom: () => void;
  trackCount: number;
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
    desc: 'Smooth rows cascading downward',
    icon: <ArrowDown className="h-3.5 w-3.5" />,
  },
  {
    id: 'bottom-to-top',
    label: 'Bottom → Top',
    desc: 'Rising color flow upward',
    icon: <ArrowUp className="h-3.5 w-3.5" />,
  },
  {
    id: 'gradient',
    label: '2D Gradient',
    desc: 'Perceptual OKLab 2D color field',
    icon: <Palette className="h-3.5 w-3.5" />,
  },
  {
    id: 'center-outward',
    label: 'Center → Outward',
    desc: 'Radial bloom from grid center',
    icon: <Compass className="h-3.5 w-3.5" />,
  },
  {
    id: 'custom',
    label: 'Custom Drag',
    desc: 'Drag & swap any cover tile',
    icon: <Hand className="h-3.5 w-3.5" />,
  },
];

export function SortControlsPanel({
  config,
  onUpdateConfig,
  onShuffleCustom,
  trackCount,
}: SortControlsPanelProps) {
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <AeroWindow
      title="2. Grid & Color Sorting"
      icon={<SlidersHorizontal className="h-3.5 w-3.5" />}
      collapsed={collapsed}
      onToggleCollapse={() => setCollapsed((c) => !c)}
    >
      <div className="space-y-4">
        {/* GRID SHAPE */}
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
            <Grid className="h-3.5 w-3.5 text-[#1768c7]" />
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

          {config.shape === 'rectangle' && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <span className="mb-1 block text-[10.5px] font-medium text-slate-600">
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
                    <SelectItem value="16:9">16:9 Widescreen</SelectItem>
                    <SelectItem value="4:3">4:3 Classic</SelectItem>
                    <SelectItem value="3:2">3:2 Photo</SelectItem>
                    <SelectItem value="2:3">2:3 Portrait</SelectItem>
                    <SelectItem value="9:16">9:16 Phone Wallpaper</SelectItem>
                    <SelectItem value="custom-cols">Custom Columns</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <span className="mb-1 block text-[10.5px] font-medium text-slate-600">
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
                    <SelectItem value="preserve-all">Keep All Songs</SelectItem>
                    <SelectItem value="trim-to-fit">Trim to Exact Grid</SelectItem>
                    <SelectItem value="repeat-to-fill">Repeat to Fill</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {config.shape === 'square' && (
            <div className="pt-1">
              <span className="mb-1 block text-[10.5px] font-medium text-slate-600">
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
                  <SelectItem value="repeat-to-fill">Repeat Covers to Fill Square</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {config.shape === 'rectangle' && config.aspectRatio === 'custom-cols' && (
            <div className="space-y-1.5 pt-1">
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
        <div className="space-y-2 border-t border-sky-900/15 pt-3">
          <label className="block text-[11px] font-semibold text-slate-800">
            Color Sorting Algorithm
          </label>
          <div className="grid grid-cols-1 gap-1.5">
            {SORT_OPTIONS.map((opt) => {
              const active = config.sortMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateConfig({ sortMode: opt.id })}
                  className={`flex items-center gap-2.5 rounded-[5px] border px-2.5 py-1.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'aero-btn-primary border-[#104e96]'
                      : 'aero-btn border-[#82a5cc]'
                  }`}
                >
                  <span className="shrink-0">{opt.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-semibold leading-tight">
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
          <div className="space-y-1.5 rounded-[5px] border border-sky-700/20 bg-sky-50/75 p-2.5">
            <span className="block text-[11px] font-semibold text-[#0e396e]">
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
          <div className="space-y-2.5 rounded-[5px] border border-sky-700/20 bg-sky-50/75 p-2.5">
            <div>
              <span className="mb-1 block text-[11px] font-semibold text-[#0e396e]">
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
                  <SelectItem value="aurora-glass">Aero Aurora Glass</SelectItem>
                  <SelectItem value="custom-two-tone">Custom Two-Tone</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {config.gradientPreset === 'custom-two-tone' && (
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center justify-between rounded border border-sky-900/20 bg-white px-2 py-1 text-[10.5px]">
                  <span>Start</span>
                  <input
                    type="color"
                    value={config.gradientStartHex}
                    onChange={(e) =>
                      onUpdateConfig({ gradientStartHex: e.target.value })
                    }
                    className="h-5 w-7 cursor-pointer border-0 bg-transparent p-0"
                  />
                </label>
                <label className="flex items-center justify-between rounded border border-sky-900/20 bg-white px-2 py-1 text-[10.5px]">
                  <span>End</span>
                  <input
                    type="color"
                    value={config.gradientEndHex}
                    onChange={(e) =>
                      onUpdateConfig({ gradientEndHex: e.target.value })
                    }
                    className="h-5 w-7 cursor-pointer border-0 bg-transparent p-0"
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
          <div className="space-y-2 rounded-[5px] border border-sky-700/20 bg-sky-50/75 p-2.5">
            <div>
              <span className="mb-1 block text-[11px] font-semibold text-[#0e396e]">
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
              <label className="flex items-center justify-between rounded border border-sky-900/20 bg-white px-2 py-1 text-[11px]">
                <span>Center Anchor Color</span>
                <input
                  type="color"
                  value={config.centerAnchorHex}
                  onChange={(e) =>
                    onUpdateConfig({ centerAnchorHex: e.target.value })
                  }
                  className="h-5 w-8 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            )}
          </div>
        )}

        {config.sortMode === 'custom' && (
          <div className="space-y-2 rounded-[5px] border border-sky-700/20 bg-sky-50/75 p-2.5">
            <p className="text-[10.5px] text-slate-700">
              Drag any album cover on the canvas and drop it onto another tile to
              swap positions.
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

        {/* VISUAL STYLING */}
        <div className="space-y-2.5 border-t border-sky-900/15 pt-3">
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
              <span>Corner Radius</span>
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

          <div className="flex items-center justify-between pt-0.5">
            <span className="text-[11px] font-medium text-slate-700">
              Canvas Backdrop
            </span>
            <input
              type="color"
              value={config.backgroundHex}
              onChange={(e) => onUpdateConfig({ backgroundHex: e.target.value })}
              className="h-6 w-9 cursor-pointer rounded border border-slate-400 bg-transparent p-0"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-700">
              Include Aero Glass Frame in Export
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
