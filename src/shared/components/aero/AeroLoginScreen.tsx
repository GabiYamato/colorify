'use client';

import * as React from 'react';
import { ArrowRight, Lock, Power, User } from 'lucide-react';
import { AeroWallpaper, type AeroThemeId } from './AeroWallpaper';

interface AeroLoginScreenProps {
  theme: AeroThemeId;
  onEnterDesktop: () => void;
}

export function AeroLoginScreen({ theme, onEnterDesktop }: AeroLoginScreenProps) {
  const [entering, setEntering] = React.useState(false);

  const handleEnter = React.useCallback(() => {
    if (entering) return;
    setEntering(true);
    setTimeout(() => {
      onEnterDesktop();
    }, 650);
  }, [entering, onEnterDesktop]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleEnter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleEnter]);

  return (
    <div className="fixed inset-0 z-[500] flex flex-col items-center justify-between overflow-hidden select-none text-white">
      <AeroWallpaper theme={theme} />

      {/* Subtle Aero logon radial vignette & center light haze */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(145,220,255,0.22)_0%,rgba(6,28,68,0.28)_62%,rgba(2,12,32,0.58)_100%)]"
      />

      {/* Top spacer */}
      <div className="h-12" />

      {/* Center Windows 7 Logon Tile */}
      <div className="relative z-10 flex flex-col items-center gap-4 px-6 text-center">
        {/* Classic Glass User Frame */}
        <button
          type="button"
          onClick={handleEnter}
          disabled={entering}
          className="group relative flex h-[132px] w-[132px] items-center justify-center border border-white/75 bg-gradient-to-b from-white/40 via-sky-200/20 to-sky-900/25 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_14px_38px_rgba(0,12,36,0.55)] backdrop-blur-xl transition-transform duration-150 hover:scale-[1.03] active:scale-[0.99] cursor-pointer"
        >
          {/* Diagonal glass sheen over frame */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.55)_0%,rgba(255,255,255,0.12)_45%,transparent_46%,rgba(255,255,255,0.16)_100%)]" />

          <div className="relative flex h-full w-full items-center justify-center border border-sky-950/35 bg-gradient-to-b from-[#9fdcff] via-[#3c97ea] to-[#114c94] shadow-inner">
            <User className="h-16 w-16 text-white/95 drop-shadow-[0_2px_6px_rgba(4,24,62,0.5)]" />
          </div>
        </button>

        {/* User Name & Status */}
        <div className="space-y-1">
          <div className="text-[22px] font-normal tracking-tight text-white drop-shadow-[0_2px_6px_rgba(0,14,40,0.85)]">
            Desktop Session
          </div>

          {entering ? (
            <div className="flex items-center justify-center gap-2.5 pt-1">
              <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-cyan-200/35 border-t-cyan-100 shadow-[0_0_10px_rgba(120,220,255,0.8)]" />
              <span className="text-[15px] font-light tracking-wide text-sky-100 drop-shadow-[0_1px_4px_rgba(0,12,35,0.8)]">
                Welcome
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 pt-1">
              <div className="flex items-center gap-2">
                <div className="border border-white/55 bg-white/20 px-4 py-1 text-xs text-sky-50 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]">
                  No password required
                </div>
                <button
                  type="button"
                  onClick={handleEnter}
                  title="Enter Desktop"
                  className="flex h-[28px] w-[34px] items-center justify-center border border-[#9ce2ff] bg-gradient-to-b from-[#89d6ff] via-[#2b8ded] to-[#1255a8] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_2px_10px_rgba(40,165,255,0.55)] hover:brightness-110 active:brightness-95 cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <span className="text-[11px] text-sky-100/80 drop-shadow-[0_1px_2px_rgba(0,12,35,0.75)]">
                Click the user tile or press Enter to sign in
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Windows 7 Logon Footer Bar */}
      <div className="relative z-10 flex w-full items-end justify-between px-6 pb-5">
        <button
          type="button"
          onClick={handleEnter}
          disabled={entering}
          className="flex items-center gap-1.5 border border-white/40 bg-white/15 px-3 py-1.5 text-[11px] text-white/95 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] hover:bg-white/25 cursor-pointer"
        >
          <Lock className="h-3.5 w-3.5" />
          <span>Sign In</span>
        </button>

        <div className="text-center text-[13px] font-light tracking-wide text-white/90 drop-shadow-[0_1px_4px_rgba(0,14,42,0.8)]">
          Windows Aero Workspace
        </div>

        <button
          type="button"
          onClick={handleEnter}
          disabled={entering}
          title="Boot into Desktop"
          className="flex items-center gap-1.5 border border-red-200/50 bg-gradient-to-b from-[#ee6d66]/85 to-[#ad231c]/90 px-2.5 py-1.5 text-[11px] text-white backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] hover:brightness-110 cursor-pointer"
        >
          <Power className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
