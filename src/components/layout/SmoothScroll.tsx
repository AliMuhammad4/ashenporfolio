"use client";
/**
 * SmoothScroll.tsx
 * Global motion layer (renders nothing visible):
 *  1. Lenis inertia scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync.
 *  2. Cinematic scroll-reveals (masked heading reveals, blur-to-sharp rises, staggered groups).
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

    /* ── 2. Cinematic reveals ─────────────────────────────────────
     * data-reveal="mask"  → heading rises out of a clipping mask
     * data-reveal (other) → blur-to-sharp + rise
     * data-stagger on a container → its [data-reveal] children cascade in.
     * data-reveal-delay="0.2" adds a delay to a single element.            */
    const EASE = "expo.out"; // ← global reveal easing
    const ctx = gsap.context(() => {
      // Individual reveals not inside a stagger container.
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.closest("[data-stagger]")) return;
        const delay = Number(el.dataset.revealDelay ?? 0);
        const trigger = { trigger: el, start: "top 88%", once: true };
        if (el.dataset.reveal === "mask") {
          gsap.from(el, { yPercent: 110, duration: 1.3, ease: EASE, delay, scrollTrigger: trigger });
        } else {
          gsap.from(el, {
            y: 48,
            opacity: 0,
            filter: "blur(10px)",
            duration: 1.2,
            ease: EASE,
            delay,
            scrollTrigger: trigger,
          });
        }
      });

      // Staggered groups (cards, chips, timeline items).
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-reveal]");
        if (!items.length) return;
        gsap.from(items, {
          y: 56,
          opacity: 0,
          filter: "blur(8px)",
          duration: 1.1,
          ease: EASE,
          stagger: Number(group.dataset.stagger || 0.1),
          scrollTrigger: { trigger: group, start: "top 85%", once: true },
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
