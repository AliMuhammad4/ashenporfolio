"use client";
/**
 * SmoothScroll.tsx
 * Global motion layer (renders nothing visible):
 *  1. Lenis inertia scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync.
 *  2. Scroll-reveal: every element with `data-reveal` fades/slides up once when
 *     it enters the viewport. `data-reveal-delay="0.2"` staggers individual items.
 * Everything is skipped when the user prefers reduced motion.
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

    /* ── 2. Scroll-reveal ─────────────────────────────────────── */
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          filter: "blur(6px)",
          duration: 1,
          ease: "power3.out",
          delay: Number(el.dataset.revealDelay ?? 0),
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, [reduced]);

  return null;
}
