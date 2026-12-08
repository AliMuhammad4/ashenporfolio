"use client";
/**
 * hooks.ts
 * Small shared client hooks for motion preferences, device class and visibility.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/** Builds a useSyncExternalStore subscription for a CSS media query. */
function mediaStore(query: string) {
  return {
    subscribe(cb: () => void) {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    get: () => window.matchMedia(query).matches,
  };
}

const reducedMotion = mediaStore("(prefers-reduced-motion: reduce)");
const coarsePointer = mediaStore("(pointer: coarse), (max-width: 767px)");

/** True when the user asked the OS for reduced motion. Server snapshot: false. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => false);
}

/** True on touch devices / small screens, used to lighten the 3D scenes. */
export function useIsMobile(): boolean {
  return useSyncExternalStore(coarsePointer.subscribe, coarsePointer.get, () => false);
}

/**
 * Tracks whether an element is near the viewport.
 * `once` latches to true (for lazy mounting); otherwise it follows visibility
 * (for pausing render loops when a canvas scrolls off-screen).
 */
export function useInView<T extends Element>(rootMargin = "200px", once = false) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, once]);

  return { ref, inView };
}
