'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/cn';

interface AeroDesktopIconProps {
  label: string;
  iconSrc?: string;
  icon?: React.ReactNode;
  selected?: boolean;
  onOpen: () => void;
}

export function AeroDesktopIcon({
  label,
  iconSrc,
  icon,
  selected = false,
  onOpen,
}: AeroDesktopIconProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      onDoubleClick={onOpen}
      className={cn(
        'group flex w-[92px] flex-col items-center gap-1 border p-2 text-center transition-all select-none cursor-pointer',
        selected
          ? 'border-white/75 bg-sky-200/30 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]'
          : 'border-transparent bg-transparent hover:border-white/60 hover:bg-sky-100/22 hover:backdrop-blur-md hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]'
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center">
        {iconSrc ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={iconSrc}
            alt={label}
            className="h-11 w-11 object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.68)] pointer-events-none"
          />
        ) : (
          icon
        )}
      </div>

      <span className="text-[11.5px] font-medium leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.95),0_0_6px_rgba(0,0,0,0.8)]">
        {label}
      </span>
    </button>
  );
}
