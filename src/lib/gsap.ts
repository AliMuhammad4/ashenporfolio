"use client";
/**
 * gsap.ts
 * Registers GSAP plugins exactly once and re-exports them, so every component
 * imports `gsap` / `ScrollTrigger` from here instead of from the packages.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
