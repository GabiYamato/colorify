'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--ui-radius)] text-xs font-medium cursor-pointer disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        aero: 'aero-btn',
        primary: 'aero-btn-primary',
        ghost:
          'text-slate-800 hover:bg-white/60 hover:border hover:border-slate-400/50 active:bg-white/40 transition-all',
        danger:
          'bg-gradient-to-b from-[#ff8f8f] via-[#e34747] to-[#b92626] border border-[#8e1a1a] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] hover:brightness-110 transition-all',
        outline:
          'border border-slate-500/60 bg-white/75 text-slate-900 hover:bg-white hover:border-[#3c7fb1] transition-all',
      },
      size: {
        default: 'h-7 px-3 py-1',
        sm: 'h-6.5 px-2.5 text-[11px]',
        lg: 'h-8 px-4 text-xs',
        icon: 'h-7 w-7',
      },
    },
    defaultVariants: {
      variant: 'aero',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
