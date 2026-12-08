"use client";
/**
 * ScrollProgress.tsx
 * Thin iridescent bar at the very top of the viewport showing reading progress.
 * Uses a CSS transform driven by scroll (passive listener + rAF) — cheap.
 */

import { useEffect, useRef } from "react";

export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px]">
      <div
        ref={bar}
        className="from-electric via-cyan to-violet h-full origin-left bg-gradient-to-r shadow-[0_0_12px_rgb(59_130_246/0.6)]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
