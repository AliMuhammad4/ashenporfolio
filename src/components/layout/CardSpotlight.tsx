"use client";
/**
 * CardSpotlight.tsx
 * One delegated pointer listener that feeds the cursor position (--sx / --sy,
 * in px) to whichever `.spotlight` card is under the pointer. The glow itself
 * is pure CSS (globals.css → "Cursor spotlight"). Renders nothing.
 */

import { useEffect } from "react";

export default function CardSpotlight() {
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    let raf = 0;
    let ev: PointerEvent | null = null;
    const apply = () => {
      raf = 0;
      if (!ev) return;
      const card = (ev.target as Element | null)?.closest?.<HTMLElement>(".spotlight");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--sx", `${(ev.clientX - r.left).toFixed(0)}px`);
      card.style.setProperty("--sy", `${(ev.clientY - r.top).toFixed(0)}px`);
    };
    const move = (e: PointerEvent) => {
      ev = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => {
      document.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
