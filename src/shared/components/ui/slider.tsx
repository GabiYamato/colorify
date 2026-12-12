'use client';

import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/shared/lib/cn';

export const Slider = React.forwardRef<
  React.ComponentRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex w-full touch-none select-none items-center',
      className
    )}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-[var(--ui-radius)] border border-[#8e9eb0] bg-[#e2e8f0] shadow-inner">
      <SliderPrimitive.Range className="absolute h-full bg-gradient-to-b from-[#5eb8ff] to-[#1972d1]" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb className="block h-3.5 w-2.5 rounded-[var(--ui-radius)] border border-[#14559e] bg-gradient-to-b from-white via-[#dfeffc] to-[#a7d0fa] shadow-[0_1px_2px_rgba(8,36,80,0.4)] hover:brightness-105 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500 cursor-pointer" />
  </SliderPrimitive.Root>
));
Slider.displayName = SliderPrimitive.Root.displayName;
