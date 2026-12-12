'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/cn';

interface AeroDesktopIconProps {
  label: string;
  icon: React.ReactNode;
  accentGradient?: string;
  selected?: boolean;
  onOpen: () => void;
}

export function AeroDesktopIcon({
  label,
  icon,
  accentGradient = 'from-[#8be0ff] via-[#2b89ea] to-[#0f4894]',
  selected = false,
  onOpen,
}: AeroDesktopIconProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      onDoubleClick={onOpen}
      className={cn(
        'group flex w-[92px] flex-col items-center gap-1.5 border p-2 text-center transition-all select-none cursor-pointer',
        selected
          ? 'border-white/70 bg-white/25 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]'
          : 'border-transparent bg-transparent hover:border-white/55 hover:bg-white/20 hover:backdrop-blur-md hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]'
      )}
    >
      {/* Classic Glassy Vista / Win7 Square Shortcut Tile */}
      <div
        className={cn(
          'relative flex h-12 w-12 items-center justify-center border border-white/75 bg-gradient-to-b text-white shadow-[0_6px_16px_rgba(4,16,42,0.48),inset_0_1px_0_rgba(255,255,255,0.85)]',
          accentGradient
        )}
      >
        <span className="pointer-events-none absolute inset-x-0 top-0 h-[46%] bg-gradient-to-b from-white/55 to-white/5" />
        <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
          {icon}
        </span>
      </div>

      {/* Classic Windows Desktop Icon Text with Dark Shadow */}
      <span className="text-[11.5px] font-medium leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] [text-shadow:0_1px_3px_rgba(0,0,0,0.95)]">
        {label}
      </span>
    </button>
  );
}
