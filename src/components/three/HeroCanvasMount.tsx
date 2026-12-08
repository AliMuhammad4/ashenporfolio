"use client";
/**
 * HeroCanvasMount.tsx
 * Decides how the hero visual is rendered:
 *  - normal: the lazy WebGL HeroScene, paused whenever the hero is off-screen;
 *  - reduced motion: a static CSS "glass orb" fallback (no WebGL at all).
 */

import { useInView, useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";
import { HeroScene } from "./index";

/** Static, motion-free stand-in for the 3D hero. */
function StaticOrb() {
  return (
    <div className="absolute top-1/2 right-[8%] hidden h-80 w-80 -translate-y-1/2 lg:block">
      <div className="from-electric/40 via-cyan/30 to-violet/40 absolute inset-0 rounded-full bg-gradient-to-br blur-2xl" />
      <div className="absolute inset-8 rounded-full border border-white/80 bg-white/40 backdrop-blur-xl" />
    </div>
  );
}

export default function HeroCanvasMount() {
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();
  const { ref, inView } = useInView<HTMLDivElement>("0px");

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0">
      {reduced ? <StaticOrb /> : <HeroScene mobile={mobile} active={inView} />}
    </div>
  );
}
