/**
 * atomState.ts
 * Shared animation state for the 3D atom, written by GSAP ScrollTriggers
 * (see components/layout/AtomScrollSync.tsx) and read every frame inside the
 * WebGL scenes. Plain mutable object → no React re-renders while scrolling.
 *
 *  hero   0 → 1  while the hero scrolls out of view (atom shrinks/rises a bit)
 *  story  0 → 1  from the end of the hero to the end of Experience:
 *                0.0–0.5  orbits expand and turn into a skills-style shell
 *                0.5–1.0  nucleus splits into two lobes, then recombines
 *  fade   1 → 0  while Projects scrolls in (atom dissolves)
 */

export const atomState = {
  hero: 0,
  story: 0,
  fade: 1,
  /** Accumulates click / hover energy pulses (count of pulses fired). */
  pulses: 0,
  /**
   * Extra visibility multiplier for the fixed desktop atom while the Highlights
   * section is on screen (it would otherwise overlap the top-right bento cards).
   * 1 = normal, 0 = hidden. Written by AtomScrollSync, read by AtomScene.
   */
  sectionDim: 1,
};
