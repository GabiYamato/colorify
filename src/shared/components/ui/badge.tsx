'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-[var(--ui-radius)] px-2 py-0.5 text-[10.5px] font-medium border',
  {
    variants: {
      variant: {
        aero: 'bg-white/80 border-[#8fa6bf] text-[#111827]',
        blue: 'bg-[#e3effc] border-[#7aa8d9] text-[#0c3669]',
        emerald: 'bg-[#eef4f9] border-[#8aa2ba] text-[#1e293b]',
        amber: 'bg-[#fef6dc] border-[#cfa854] text-[#5c4308]',
      },
    },
    defaultVariants: {
      variant: 'aero',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
