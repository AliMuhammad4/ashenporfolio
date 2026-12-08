"use client";
/**
 * AtomScrollSync.tsx
 * Binds page scroll to the 3D atom through GSAP ScrollTrigger (scrubbed),
 * writing into the shared atomState object that AtomScene reads each frame.
 *
 *   #top          → atomState.hero   (0 at top, 1 when hero is scrolled past)
 *   #summary→#experience → atomState.story (orbits expand, nucleus splits/recombines)
 *   #projects     → atomState.fade   (atom dissolves as projects enter)
 *
 * Renders nothing. Skipped for reduced motion.
 */

import { useEffect } from "react";
import { atomState } from "@/lib/atomState";
import { ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";

export default function AtomScrollSync() {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const triggers: ScrollTrigger[] = [];

    // 1. Hero progress.
    const hero = document.getElementById("top");
    if (hero) {
      triggers.push(
        ScrollTrigger.create({
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => (atomState.hero = self.progress),
        }),
      );
    }

    // 2. Story progress: from summary start to experience end.
    const summary = document.getElementById("summary");
    const experience = document.getElementById("experience");
    if (summary && experience) {
      triggers.push(
        ScrollTrigger.create({
          trigger: summary,
          start: "top bottom",
          endTrigger: experience,
          end: "bottom center",
          scrub: 0.5,
          onUpdate: (self) => (atomState.story = self.progress),
        }),
      );
    }

    // 3. Fade out as projects enters.
    const projects = document.getElementById("projects");
    if (projects) {
      triggers.push(
        ScrollTrigger.create({
          trigger: projects,
          start: "top bottom",
          end: "top 30%",
          scrub: 0.5,
          onUpdate: (self) => (atomState.fade = 1 - self.progress),
        }),
      );
    }

    // 4. Highlights: glide the atom away while the bento cards are on screen.
    const highlights = document.getElementById("highlights");
    if (highlights) {
      // Only on wide screens: on phones the atom is not a fixed layer.
      const wide = window.matchMedia("(min-width: 768px)");
      triggers.push(
        ScrollTrigger.create({
          trigger: highlights,
          start: "top 85%",
          end: "bottom 15%",
          onToggle: (self) => (atomState.sectionDim = self.isActive && wide.matches ? 0 : 1),
        }),
      );
    }

    return () => triggers.forEach((t) => t.kill());
  }, [reduced]);

  return null;
}
