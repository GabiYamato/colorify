'use client';

import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/shared/lib/cn';

export const Tabs = TabsPrimitive.Root;

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'inline-flex w-full items-end border-b border-[#898c95] bg-transparent px-0.5 gap-0.5',
      className
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'inline-flex flex-1 items-center justify-center gap-1.5 rounded-t-[var(--ui-radius)] border border-b-0 border-[#9ca7b8] bg-gradient-to-b from-[#f3f6fa] to-[#dce4ef] px-2.5 py-1 text-[11px] font-medium text-slate-700 cursor-pointer transition-colors',
      'hover:from-[#f8fbff] hover:to-[#e4effc] hover:text-slate-950',
      'data-[state=active]:relative data-[state=active]:top-[1px] data-[state=active]:border-[#7f9db9] data-[state=active]:bg-gradient-to-b data-[state=active]:from-white data-[state=active]:to-[#f0f4f9] data-[state=active]:pb-1.5 data-[state=active]:font-semibold data-[state=active]:text-[#0b2a52]',
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn('border border-t-0 border-[#898c95] bg-white/85 p-2.5 focus-visible:outline-none', className)}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;
