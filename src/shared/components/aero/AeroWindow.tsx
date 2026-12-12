'use client';

import * as React from 'react';
import { Copy, Minus, Square, X } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export interface DesktopWindowRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

type DragMode =
  | 'move'
  | 'n'
  | 's'
  | 'e'
  | 'w'
  | 'nw'
  | 'ne'
  | 'sw'
  | 'se';

interface AeroWindowProps {
  title: string;
  iconSrc?: string;
  icon?: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;

  // Desktop window management props
  desktopMode?: boolean;
  rect?: DesktopWindowRect;
  minWidth?: number;
  minHeight?: number;
  zIndex?: number;
  isActive?: boolean;
  isMinimized?: boolean;
  isMaximized?: boolean;
  onFocus?: () => void;
  onMove?: (x: number, y: number) => void;
  onResize?: (width: number, height: number) => void;
  onSetRect?: (rect: DesktopWindowRect) => void;
  onMinimize?: () => void;
  onToggleMaximize?: () => void;
}

export function AeroWindow({
  title,
  iconSrc,
  icon,
  headerActions,
  children,
  className,
  bodyClassName,
  desktopMode = false,
  rect,
  minWidth = 220,
  minHeight = 160,
  zIndex = 10,
  isActive = true,
  isMinimized = false,
  isMaximized = false,
  onFocus,
  onMove,
  onResize,
  onSetRect,
  onMinimize,
  onToggleMaximize,
}: AeroWindowProps) {
  const dragState = React.useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  React.useEffect(() => {
    if (!desktopMode) return;

    const handlePointerMove = (e: PointerEvent) => {
      const ds = dragState.current;
      if (!ds) return;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      const vw = window.innerWidth;
      const vh = window.innerHeight - 44;

      if (ds.mode === 'move') {
        const nx = Math.max(-ds.origW + 100, Math.min(vw - 100, ds.origX + dx));
        const ny = Math.max(0, Math.min(vh - 32, ds.origY + dy));
        onMove?.(nx, ny);
        return;
      }

      let nx = ds.origX;
      let ny = ds.origY;
      let nw = ds.origW;
      let nh = ds.origH;

      if (ds.mode.includes('e')) {
        nw = Math.max(minWidth, ds.origW + dx);
      }
      if (ds.mode.includes('s')) {
        nh = Math.max(minHeight, Math.min(vh - ds.origY, ds.origH + dy));
      }
      if (ds.mode.includes('w')) {
        const proposedW = ds.origW - dx;
        if (proposedW >= minWidth) {
          nw = proposedW;
          nx = ds.origX + dx;
        } else {
          nw = minWidth;
          nx = ds.origX + (ds.origW - minWidth);
        }
      }
      if (ds.mode.includes('n')) {
        const maxBottom = ds.origY + ds.origH;
        const clampedY = Math.max(0, Math.min(maxBottom - minHeight, ds.origY + dy));
        ny = clampedY;
        nh = maxBottom - clampedY;
      }

      if (onSetRect) {
        onSetRect({ x: nx, y: ny, width: nw, height: nh });
      } else {
        if (nx !== ds.origX || ny !== ds.origY) onMove?.(nx, ny);
        onResize?.(nw, nh);
      }
    };

    const handlePointerUp = () => {
      dragState.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [desktopMode, minWidth, minHeight, onMove, onResize, onSetRect]);

  if (isMinimized) {
    return null;
  }

  const startDrag = (e: React.PointerEvent, mode: DragMode) => {
    if (!desktopMode || isMaximized || !rect) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    onFocus?.();
    dragState.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.x,
      origY: rect.y,
      origW: rect.width,
      origH: rect.height,
    };
  };

  const style: React.CSSProperties | undefined = desktopMode
    ? isMaximized
      ? {
          position: 'fixed',
          left: 4,
          top: 4,
          width: 'calc(100vw - 8px)',
          height: 'calc(100vh - 50px)',
          zIndex,
        }
      : rect
        ? {
            position: 'fixed',
            left: rect.x,
            top: rect.y,
            width: rect.width,
            height: rect.height,
            zIndex,
          }
        : undefined
    : undefined;

  return (
    <section
      onPointerDownCapture={() => onFocus?.()}
      style={style}
      className={cn(
        'aero-window flex flex-col p-[6px] transition-shadow duration-150',
        !isActive && desktopMode && 'aero-window-inactive',
        className
      )}
    >
      {/* Classic Aero Glass Titlebar */}
      <header
        onPointerDown={(e) => startDrag(e, 'move')}
        onDoubleClick={() => onToggleMaximize?.()}
        className={cn(
          'aero-titlebar-sheen touch-none flex items-center justify-between gap-2 px-1.5 py-1 select-none',
          desktopMode && !isMaximized ? 'cursor-move' : 'cursor-default'
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {iconSrc ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={iconSrc} alt="" className="h-4 w-4 shrink-0 object-contain" />
          ) : (
            icon && (
              <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center border border-white/75 bg-white/75 text-[#174f96]">
                {icon}
              </span>
            )
          )}
          <h2 className="aero-title-halo truncate text-[12px] font-semibold tracking-[-0.01em] text-[#0b1f3d]">
            {title}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {headerActions}
          <div className="flex items-center overflow-hidden rounded-[var(--ui-radius)] border border-slate-900/50 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onMinimize?.();
              }}
              title="Minimize to taskbar"
              className="flex h-[19px] w-[26px] items-center justify-center border-r border-slate-900/30 bg-gradient-to-b from-white/75 via-white/35 to-sky-200/40 text-[#0b274d] hover:from-white hover:to-sky-200/80 cursor-pointer"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMaximize?.();
              }}
              title={isMaximized ? 'Restore down' : 'Maximize'}
              className="flex h-[19px] w-[26px] items-center justify-center border-r border-slate-900/30 bg-gradient-to-b from-white/75 via-white/35 to-sky-200/40 text-[#0b274d] hover:from-white hover:to-sky-200/80 cursor-pointer"
            >
              {isMaximized ? (
                <Copy className="h-2.5 w-2.5" />
              ) : (
                <Square className="h-2.5 w-2.5" />
              )}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onMinimize?.();
              }}
              title="Minimize window"
              className="flex h-[19px] w-[36px] items-center justify-center bg-gradient-to-b from-[#f7948e] via-[#db433b] to-[#b8201a] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] hover:brightness-110 hover:shadow-[0_0_8px_rgba(235,55,45,0.85)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Frosted Client Area */}
      <div
        className={cn(
          'aero-panel-inner min-h-0 flex-1 overflow-auto p-2.5',
          bodyClassName
        )}
      >
        {children}
      </div>

      {/* All 8 Desktop Edge & Corner Resize Handles */}
      {desktopMode && !isMaximized && (
        <>
          <div
            onPointerDown={(e) => startDrag(e, 'n')}
            className="touch-none absolute inset-x-2 top-0 h-1.5 cursor-ns-resize"
          />
          <div
            onPointerDown={(e) => startDrag(e, 's')}
            className="touch-none absolute inset-x-2 bottom-0 h-1.5 cursor-ns-resize"
          />
          <div
            onPointerDown={(e) => startDrag(e, 'w')}
            className="touch-none absolute inset-y-2 left-0 w-1.5 cursor-ew-resize"
          />
          <div
            onPointerDown={(e) => startDrag(e, 'e')}
            className="touch-none absolute inset-y-2 right-0 w-1.5 cursor-ew-resize"
          />
          <div
            onPointerDown={(e) => startDrag(e, 'nw')}
            className="touch-none absolute top-0 left-0 h-2.5 w-2.5 cursor-nwse-resize"
          />
          <div
            onPointerDown={(e) => startDrag(e, 'ne')}
            className="touch-none absolute top-0 right-0 h-2.5 w-2.5 cursor-nesw-resize"
          />
          <div
            onPointerDown={(e) => startDrag(e, 'sw')}
            className="touch-none absolute bottom-0 left-0 h-2.5 w-2.5 cursor-nesw-resize"
          />
          <div
            onPointerDown={(e) => startDrag(e, 'se')}
            title="Drag to resize window"
            className="touch-none absolute right-0.5 bottom-0.5 flex h-4 w-4 cursor-nwse-resize items-end justify-end p-0.5 opacity-75 hover:opacity-100"
          >
            <svg width="9" height="9" viewBox="0 0 9 9" className="text-slate-700">
              <path
                d="M8 1L1 8M8 4.5L4.5 8M8 8L8 8"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </svg>
          </div>
        </>
      )}
    </section>
  );
}
