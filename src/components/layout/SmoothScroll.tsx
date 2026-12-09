"use client";
/**
 * SmoothScroll.tsx
 * Global motion layer (renders nothing visible): Lenis inertia scrolling,
 * driven by GSAP's ticker so ScrollTrigger stays in sync.
 * Scroll reveals live in RevealManager.tsx (post-hydration, class based).
 * Skipped when the user prefers reduced motion.
 */

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { setLenis } from "@/lib/lenis";

export default function SmoothScroll() {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;

    /* ── 1. Lenis ─────────────────────────────────────────────── */
    const lenis = new Lenis({
      duration: 1.15, // ← higher = floatier scroll
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      anchors: { offset: -72 }, // smooth-scroll plain #hash links too
    });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, [reduced]);

  return null;
}
