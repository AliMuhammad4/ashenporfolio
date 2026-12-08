"use client";
/**
 * lenis.ts
 * Holds the single Lenis smooth-scroll instance so any component (e.g. navbar
 * links, "View projects" button) can scroll programmatically.
 */

import type Lenis from "lenis";

let instance: Lenis | null = null;

/** Called by <SmoothScroll> when Lenis is created / destroyed. */
export function setLenis(l: Lenis | null): void {
  instance = l;
}

/**
 * Smoothly scrolls to a section id (falls back to native scrolling when Lenis
 * is disabled, e.g. with prefers-reduced-motion). Moves focus for keyboard users.
 */
export function scrollToId(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  if (instance) instance.scrollTo(el, { offset: -72, duration: 1.4 });
  else el.scrollIntoView({ behavior: "auto", block: "start" });
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  history.replaceState(null, "", `#${id}`);
}
