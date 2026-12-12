'use client';

import * as React from 'react';
import { Minus, Square, X } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface AeroWindowProps {
  title: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onClose?: () => void;
}

export function AeroWindow({
  title,
  icon,
  badge,
  headerActions,
  children,
  className,
  bodyClassName,
  collapsed = false,
  onToggleCollapse,
  onClose,
}: AeroWindowProps) {
  return (
    <section
      className={cn(
        'aero-window flex flex-col rounded-[10px] p-1.5 transition-all duration-200',
        className
      )}
    >
      {/* Windows 7 / Vista Glass Titlebar */}
      <header className="aero-titlebar-sheen flex items-center justify-between gap-2 rounded-t-[7px] px-2.5 py-1.5 select-none">
        <div className="flex min-w-0 items-center gap-2">
          {icon && (
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border border-white/75 bg-gradient-to-b from-white/85 to-sky-100/80 text-[#1256a6] shadow-sm">
              {icon}
            </span>
          )}
          <h2 className="aero-title-halo truncate text-[12.5px] font-semibold tracking-[-0.01em] text-[#092142]">
            {title}
          </h2>
          {badge}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {headerActions}
          {/* Authentic Aero Window Caption Buttons */}
          <div className="flex items-center overflow-hidden rounded-[4px] border border-slate-900/35 shadow-[0_1px_0_rgba(255,255,255,0.65)]">
            <button
              type="button"
              onClick={onToggleCollapse}
              title={collapsed ? 'Restore panel' : 'Minimize panel'}
              className="flex h-[20px] w-[26px] items-center justify-center border-r border-slate-900/25 bg-gradient-to-b from-white/70 via-white/30 to-sky-200/35 text-[#0b274d] hover:from-white/95 hover:to-sky-200/75 cursor-pointer"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Toggle size"
              className="flex h-[20px] w-[26px] items-center justify-center border-r border-slate-900/25 bg-gradient-to-b from-white/70 via-white/30 to-sky-200/35 text-[#0b274d] hover:from-white/95 hover:to-sky-200/75 cursor-pointer"
            >
              <Square className="h-2.5 w-2.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={!onClose}
              title={onClose ? 'Close' : 'Window pinned'}
              className={cn(
                'flex h-[20px] w-[34px] items-center justify-center bg-gradient-to-b from-[#f7948e] via-[#db433b] to-[#b8201a] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]',
                onClose
                  ? 'hover:brightness-110 hover:shadow-[0_0_8px_rgba(235,55,45,0.8)] cursor-pointer'
                  : 'opacity-70 cursor-default'
              )}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Inner Crisp Client Frame */}
      {!collapsed && (
        <div
          className={cn(
            'aero-panel-inner flex-1 rounded-[6px] p-3',
            bodyClassName
          )}
        >
          {children}
        </div>
      )}
    </section>
  );
}
