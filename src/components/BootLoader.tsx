"use client";

import { useEffect, useState } from "react";

const BOOT_DURATION_MS = 2400;
const HOLD_AT_100_MS = 380;
const EXIT_DURATION_MS = 1100;

export function BootLoader() {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setDone(true);
      return;
    }

    let rafId = 0;
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / BOOT_DURATION_MS, 1);
      // Smooth easeOutCubic progression
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        holdTimer = setTimeout(() => {
          setExiting(true);
          exitTimer = setTimeout(() => {
            setDone(true);
          }, EXIT_DURATION_MS);
        }, HOLD_AT_100_MS);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (holdTimer) clearTimeout(holdTimer);
      if (exitTimer) clearTimeout(exitTimer);
    };
  }, []);

  const dismissNow = () => {
    if (exiting || done) return;
    setProgress(100);
    setExiting(true);
    setTimeout(() => setDone(true), EXIT_DURATION_MS);
  };

  if (done) return null;

  return (
    <div
      aria-hidden="true"
      onClick={dismissNow}
      className={`fixed inset-0 z-[200] flex cursor-pointer select-none flex-col items-center justify-center overflow-hidden border-b border-gold/25 bg-paper transition-all duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting ? "-translate-y-full opacity-0 pointer-events-none" : "translate-y-0 opacity-100"
      }`}
    >
      {/* Ambient gold radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(216, 184, 117, 0.14) 0%, rgba(216, 184, 117, 0.03) 34%, transparent 66%)",
        }}
      />

      {/* Subtle architectural grid hairlines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(216,184,117,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(216,184,117,0.06) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(circle at 50% 50%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 50%, black 20%, transparent 75%)",
        }}
      />

      {/* Corner editorial registration marks */}
      <div className="pointer-events-none absolute inset-6 sm:inset-10">
        <span className="absolute top-0 left-0 h-5 w-5 border-t border-l border-gold/40" />
        <span className="absolute top-0 right-0 h-5 w-5 border-t border-r border-gold/40" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-gold/40" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-gold/40" />
      </div>

      {/* Centerpiece */}
      <div
        className={`relative flex w-full max-w-md flex-col items-center px-8 text-center transition-all duration-700 ease-out ${
          exiting ? "-translate-y-4 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <div className="mb-5 flex items-center gap-2.5 font-mono text-[10px] tracking-[0.28em] text-gold/80 uppercase">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
          <span>Lush Studio // New Delhi</span>
        </div>

        {/* Brand logo with subtle scale & reveal */}
        <div
          className={`relative mb-7 w-[260px] sm:w-[340px] transition-all duration-1000 ease-out ${
            progress > 3 ? "scale-100 opacity-100" : "scale-95 opacity-0"
          }`}
        >
          <img
            src="/images/lush-logo.png"
            alt=""
            width={1024}
            height={142}
            className="h-auto w-full object-contain drop-shadow-[0_0_28px_rgba(216,184,117,0.22)]"
          />
        </div>

        {/* Hairline gold progress bar */}
        <div className="relative h-[2px] w-full max-w-[260px] overflow-hidden rounded-full bg-line">
          <div
            className="h-full origin-center rounded-full bg-gradient-to-r from-gold-antique via-gold-bright to-gold-antique transition-transform duration-75 ease-out"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>

        {/* Telemetry row */}
        <div className="mt-4 flex w-full max-w-[260px] items-center justify-between font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
          <span>{progress < 100 ? "Initializing" : "Ready"}</span>
          <span className="tabular-nums text-gold">
            {String(progress).padStart(2, "0")}%
          </span>
        </div>
      </div>

      {/* Bottom subtle skip hint */}
      <div className="pointer-events-none absolute bottom-7 font-mono text-[9px] tracking-[0.24em] text-dim uppercase">
        Click anywhere to enter
      </div>
    </div>
  );
}
