'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium border backdrop-blur-sm',
  {
    variants: {
      variant: {
        aero: 'bg-white/65 border-white/80 text-[#0c2c57] shadow-[0_1px_2px_rgba(12,35,70,0.12)]',
        blue: 'bg-gradient-to-b from-[#d8eeff] to-[#b5dcff] border-[#61a4e8] text-[#093266]',
        emerald:
          'bg-gradient-to-b from-[#d7fced] to-[#acefd6] border-[#42b88a] text-[#07452e]',
        amber:
          'bg-gradient-to-b from-[#fff2cc] to-[#ffe191] border-[#d99d26] text-[#593b00]',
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
