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
      'peer inline-flex h-4.5 w-8 shrink-0 cursor-pointer items-center rounded-[var(--ui-radius)] border border-[#6e7b8b] bg-gradient-to-b from-[#d8dee6] to-[#f4f7fa] p-0.5 shadow-inner transition-colors',
      'data-[state=checked]:border-[#1559a8] data-[state=checked]:bg-gradient-to-b data-[state=checked]:from-[#5cb5ff] data-[state=checked]:to-[#1a73d8]',
      className
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        'pointer-events-none block h-3 w-3 rounded-[var(--ui-radius)] border border-slate-500/70 bg-gradient-to-b from-white to-slate-200 shadow-sm transition-transform',
        'data-[state=checked]:translate-x-3.5 data-[state=unchecked]:translate-x-0'
      )}
    />
  </SwitchPrimitive.Root>
));
Switch.displayName = SwitchPrimitive.Root.displayName;
