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
      'inline-flex w-full items-center gap-1 rounded-[6px] border border-sky-900/20 bg-white/45 p-1 shadow-[inset_0_1px_2px_rgba(10,35,70,0.08)] backdrop-blur-sm',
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
      'inline-flex flex-1 items-center justify-center gap-1.5 rounded-[4px] px-2.5 py-1 text-[11px] font-medium text-slate-700 cursor-pointer transition-all',
      'hover:bg-white/60 hover:text-slate-950',
      'data-[state=active]:bg-gradient-to-b data-[state=active]:from-white data-[state=active]:via-[#e9f4ff] data-[state=active]:to-[#cce4fa]',
      'data-[state=active]:text-[#0b2a52] data-[state=active]:border data-[state=active]:border-[#5993cc]',
      'data-[state=active]:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_1px_3px_rgba(12,48,96,0.18)]',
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
    className={cn('mt-2.5 focus-visible:outline-none', className)}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;
