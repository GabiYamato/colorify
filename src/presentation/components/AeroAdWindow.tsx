'use client';

import * as React from 'react';
import { AeroWindow, type DesktopWindowRect } from '@/shared';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AeroAdWindowProps {
  desktopMode: boolean;
  rect: DesktopWindowRect;
  zIndex: number;
  isActive: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  onFocus: () => void;
  onMove: (x: number, y: number) => void;
  onSetRect: (rect: DesktopWindowRect) => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
}

export function AeroAdWindow({
  desktopMode,
  rect,
  zIndex,
  isActive,
  isMinimized,
  isMaximized,
  onFocus,
  onMove,
  onSetRect,
  onMinimize,
  onToggleMaximize,
}: AeroAdWindowProps) {
  const clientId =
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-3686697371387731';
  const slotId = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID || '';
  const isConfigured = Boolean(clientId && slotId);
  const pushedRef = React.useRef(false);

  React.useEffect(() => {
    if (!isConfigured || isMinimized || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // AdSense script may still be loading or blocked by an adblocker
    }
  }, [isConfigured, isMinimized]);

  return (
    <AeroWindow
      title="pls don close, this pays me"
      iconSrc="/icons/theme.svg"
      desktopMode={desktopMode}
      rect={rect}
      minWidth={150}
      minHeight={180}
      zIndex={zIndex}
      isActive={isActive}
      isMinimized={isMinimized}
      isMaximized={isMaximized}
      onFocus={onFocus}
      onMove={onMove}
      onSetRect={onSetRect}
      onMinimize={onMinimize}
      onToggleMaximize={onToggleMaximize}
      bodyClassName="flex flex-col items-center justify-center p-2"
    >
      {isConfigured ? (
        <div className="flex h-full w-full items-center justify-center overflow-hidden bg-white/70 border border-[#cbb7c7]">
          <ins
            className="adsbygoogle block h-full w-full"
            data-ad-client={clientId}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 border border-dashed border-[#b59eb0] bg-[#fcf7fa] p-2.5 text-center">
          <span className="text-[11px] font-semibold text-slate-800">
            pls don close, this pays me
          </span>
          <span className="text-[10px] leading-snug text-slate-600">
            AdSense ready. Set <code>NEXT_PUBLIC_ADSENSE_CLIENT_ID</code> &amp;{' '}
            <code>NEXT_PUBLIC_ADSENSE_SLOT_ID</code> in Vercel.
          </span>
        </div>
      )}
    </AeroWindow>
  );
}
