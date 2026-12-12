'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/cn';

interface AeroColorChipProps {
  hex: string;
  size?: 'sm' | 'md' | 'lg';
  title?: string;
  className?: string;
}

export function AeroColorChip({
  hex,
  size = 'md',
  title,
  className,
}: AeroColorChipProps) {
  const dims =
    size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-6 w-6' : 'h-4.5 w-4.5';

  return (
    <span
      title={title || hex}
      className={cn(
        'relative inline-block shrink-0 rounded-full border border-slate-900/35 shadow-[0_1px_3px_rgba(0,0,0,0.28)] overflow-hidden',
        dims,
        className
      )}
      style={{ backgroundColor: hex }}
    >
      <span className="pointer-events-none absolute inset-x-0.5 top-0.5 h-[42%] rounded-full bg-gradient-to-b from-white/75 to-white/5" />
    </span>
  );
}
