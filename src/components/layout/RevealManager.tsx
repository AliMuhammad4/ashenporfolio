"use client";
/**
 * RevealManager.tsx
 * ---------------------------------------------------------------------------
 * Cinematic scroll reveals WITHOUT hydration mismatches.
 *
 * Why this exists: the old version ran `gsap.from()` on every [data-reveal]
 * element from the root layout. The layout can hydrate before the page
 * segment, so GSAP wrote inline styles (opacity / filter / transform) onto
 * server-rendered HTML that React had not hydrated yet → "A tree hydrated but
 * some attributes … didn't match".
 *
 * How it works now (no inline animation styles at all):
 *   1. This component is rendered INSIDE the page (after all sections), so its
 *      post-mount effect only runs once the page tree has hydrated.
 *   2. After mount it adds `reveal-ready` to <html>. CSS (globals.css →
 *      "Scroll reveals") then hides every [data-reveal] element that is not
 *      yet `[data-revealed]`. Nothing is hidden in the server HTML, so
 *      no-JS visitors and crawlers always see all content.
 *   3. An IntersectionObserver sets `data-revealed` when an element enters the
 *      viewport; CSS transitions (expo-out) play the blur-to-sharp rise or the
 *      masked heading reveal.
 *
 * Markup API (unchanged):
 *   data-reveal            → blur-to-sharp rise
 *   data-reveal="mask"     → rises out of a clipping parent (headings)
 *   data-reveal-delay="…"  → extra delay in seconds
 *   data-stagger="0.1"     → on a container: its [data-reveal] children cascade
 *
 * prefers-reduced-motion: nothing is hidden or animated.
 */

import { useEffect } from "react";

/** Hero reveal waits for the first-visit intro overlay to fade (see IntroLoader). */
const INTRO_DELAY_S = 2.5;

export default function RevealManager() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const introPlaying = root.dataset.intro === "play";

    // Per-element delay: own delay + stagger index inside a [data-stagger] group.
    els.forEach((el) => {
      let delay = Number(el.dataset.revealDelay ?? 0);
      const group = el.parentElement?.closest<HTMLElement>("[data-stagger]");
      if (group) {
        const items = Array.from(group.querySelectorAll<HTMLElement>("[data-reveal]"));
        delay += items.indexOf(el) * Number(group.dataset.stagger || 0.1);
      }
      if (introPlaying && el.closest("#top")) delay += INTRO_DELAY_S;
      if (delay) el.style.setProperty("--reveal-delay", `${delay}s`);
    });

    // Switch the hidden state on WITHOUT transitions (no fade-out flash), then
    // re-enable transitions on the next frame.
    root.classList.add("reveal-ready", "reveal-instant");
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => root.classList.remove("reveal-instant"));
    });

    // Mask reveals sit inside overflow-hidden parents (the clipped child
    // never "intersects"), so the parent is observed for them.
    const targetOf = (el: HTMLElement) =>
      el.dataset.reveal === "mask" && el.parentElement ? el.parentElement : el;
    const byTarget = new Map<Element, HTMLElement[]>();
    els.forEach((el) => {
      const t = targetOf(el);
      byTarget.set(t, [...(byTarget.get(t) ?? []), el]);
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          byTarget.get(entry.target)?.forEach((el) => (el.dataset.revealed = ""));
          io.unobserve(entry.target);
        });
      },
      // Fire a little before the element is fully on screen.
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );
    byTarget.forEach((_, t) => io.observe(t));

    // Safety net: never leave content hidden (e.g. very tall elements).
    const safety = window.setTimeout(() => {
      els.forEach((el) => {
        const r = targetOf(el).getBoundingClientRect();
        if (r.top < innerHeight) el.dataset.revealed = "";
      });
    }, 4000);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(safety);
      root.classList.remove("reveal-ready", "reveal-instant");
    };
  }, []);

  return null;
}
