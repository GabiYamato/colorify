'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/cn';

interface AeroProgressBarProps {
  value: number; // 0..100
  label?: string;
  className?: string;
}

export function AeroProgressBar({ value, label, className }: AeroProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('space-y-1', className)}>
      {label && (
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-700">
          <span>{label}</span>
          <span className="tabular-nums text-[#1159a8]">{Math.round(clamped)}%</span>
        </div>
      )}
      <div className="relative h-3.5 w-full overflow-hidden rounded-[4px] border border-slate-500/50 bg-gradient-to-b from-slate-200 via-slate-100 to-white shadow-inner">
        <div
          className="relative h-full overflow-hidden rounded-[2px] bg-gradient-to-b from-[#8cf59f] via-[#2cc94b] to-[#139c30] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-all duration-200"
          style={{ width: `${clamped}%` }}
        >
          <div className="aero-progress-sweep absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        </div>
      </div>
    </div>
  );
}
