'use client';

import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/shared/lib/cn';

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-slate-500/50 bg-gradient-to-b from-slate-300 to-slate-100 p-0.5 shadow-inner transition-colors',
      'data-[state=checked]:border-[#1559a8] data-[state=checked]:bg-gradient-to-b data-[state=checked]:from-[#5eb8ff] data-[state=checked]:to-[#1a73d8]',
      className
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        'pointer-events-none block h-3.5 w-3.5 rounded-full bg-gradient-to-b from-white to-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-transform',
        'data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0'
      )}
    />
  </SwitchPrimitive.Root>
));
Switch.displayName = SwitchPrimitive.Root.displayName;
