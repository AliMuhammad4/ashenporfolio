"use client";
/**
 * HeroCanvasMount.tsx
 * Decides how the hero visual is rendered:
 *  - normal: the lazy WebGL ArchitectureScene (v4), paused whenever the hero is off-screen;
 *  - reduced motion: a static CSS "glass orb" fallback (no WebGL at all).
 */

import { useInView, useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";
import { ArchitectureScene } from "./index";

/** Static, motion-free stand-in: a CSS isometric stack of glass slabs. */
function StaticStack() {
  return (
    <div className="arch-static absolute top-[8%] right-[4%] hidden h-[40vh] w-[42%] lg:block">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="arch-static__slab" style={{ bottom: `${i * 15}%`, opacity: 1 - i * 0.06 }} />
      ))}
    </div>
  );
}

export default function HeroCanvasMount() {
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();
  // Keep rendering while any section before Projects is on screen (the atom is a fixed
  // page-wide layer that tells the scroll story); pause afterwards to save GPU.
  const { ref, inView } = useInView<HTMLDivElement>("0px");

  // v4: the architecture diagram lives inside the hero only (right half on
  // desktop, upper area on phones) — it does not travel behind other sections.
  void mobile;
  // No pointer-events-none: hovering a block should show its tooltip.
  const wrapper = "hero-canvas absolute inset-0";

  return (
    // FIXED layer behind all page content (-z-[5]) so the atom travels with the scroll story.
    <div ref={ref} aria-hidden className={wrapper}>
      {reduced ? <StaticStack /> : <ArchitectureScene mode="hero" active={inView} />}
    </div>
  );
}
