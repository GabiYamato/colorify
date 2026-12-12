'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/cn';

interface AeroProgressBarProps {
  value: number;
  label?: string;
  className?: string;
}

export function AeroProgressBar({ value, label, className }: AeroProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('space-y-1', className)}>
      {label && (
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-800">
          <span>{label}</span>
          <span className="tabular-nums text-slate-700">{Math.round(clamped)}%</span>
        </div>
      )}
      <div className="relative h-3.5 w-full overflow-hidden rounded-[var(--ui-radius)] border border-[#7c8c9e] bg-[#e6ebf2] shadow-inner">
        <div
          className="relative h-full overflow-hidden bg-gradient-to-b from-[#6fd87c] via-[#2ab63e] to-[#1a912a] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] transition-all duration-200"
          style={{ width: `${clamped}%` }}
        >
          <div className="aero-progress-sweep absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
        </div>
      </div>
    </div>
  );
}
