'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogPortal = DialogPrimitive.Portal;
export const DialogClose = DialogPrimitive.Close;

export const DialogOverlay = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[3px]',
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

export const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { title?: string }
>(({ className, children, title, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        'aero-window fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[10px] p-1.5',
        className
      )}
      {...props}
    >
      <div className="aero-titlebar-sheen flex items-center justify-between rounded-t-[8px] px-3 py-1.5">
        <DialogPrimitive.Title className="aero-title-halo text-xs font-semibold text-[#0b2345]">
          {title || 'Colorify Dialog'}
        </DialogPrimitive.Title>
        <DialogPrimitive.Close className="flex h-5 w-9 items-center justify-center rounded-[3px] border border-red-900/40 bg-gradient-to-b from-[#ff9494] via-[#df4242] to-[#b82020] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] hover:brightness-110 cursor-pointer">
          <X className="h-3.5 w-3.5" />
        </DialogPrimitive.Close>
      </div>
      <div className="aero-panel-inner rounded-[6px] p-4">{children}</div>
    </DialogPrimitive.Content>
  </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;
