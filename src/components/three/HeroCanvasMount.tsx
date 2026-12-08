"use client";
/**
 * HeroCanvasMount.tsx
 * Decides how the hero visual is rendered:
 *  - normal: the lazy WebGL AtomScene, paused whenever the hero is off-screen;
 *  - reduced motion: a static CSS "glass orb" fallback (no WebGL at all).
 */

import { useEffect } from "react";
import { atomState } from "@/lib/atomState";
import { useInView, useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";
import { AtomScene } from "./index";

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
  // Keep rendering while any section before Projects is on screen (the atom is a fixed
  // page-wide layer that tells the scroll story); pause afterwards to save GPU.
  const { ref, inView } = useInView<HTMLDivElement>("0px");

  // Phones: keep the atom inside the hero only (a fixed atom would sit behind the text).
  // On phones the atom only lives inside the hero, so reset the story fade values.
  useEffect(() => {
    if (mobile) {
      atomState.story = 0;
      atomState.fade = 1;
    }
  }, [mobile]);

  const wrapper = mobile
    ? "pointer-events-none absolute inset-0"
    : "pointer-events-none fixed inset-0 -z-[5]";

  return (
    // FIXED layer behind all page content (-z-[5]) so the atom travels with the scroll story.
    <div ref={ref} aria-hidden className={wrapper}>
      {reduced ? <StaticOrb /> : <AtomScene mobile={mobile} active={inView} />}
    </div>
  );
}
