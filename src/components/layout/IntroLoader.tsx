"use client";
/**
 * IntroLoader.tsx
 * First-visit intro: a pearl overlay where particles assemble into the name,
 * with a progress line, then the overlay fades away (~2 s total).
 *
 * - Shown once per browser session (sessionStorage flag).
 * - Server-rendered as plain markup with a CSS auto-fade fallback, so the page
 *   never stays covered even if JavaScript fails.
 * - Hidden entirely for prefers-reduced-motion (see globals.css).
 * - aria-hidden: the real content underneath is always in the DOM for ATS/SEO.
 */

import { useEffect, useState } from "react";
import { LoaderParticles } from "@/components/three";

const SHOW_MS = 2900; // ← how long the intro stays before fading
const FADE_MS = 650;

export default function IntroLoader() {
  const [phase, setPhase] = useState<"show" | "fade" | "gone">("show");

  useEffect(() => {
    const seen = sessionStorage.getItem("intro-seen") === "1";
    sessionStorage.setItem("intro-seen", "1");
    // Tells RevealManager whether to hold the hero reveal until the overlay fades.
    document.documentElement.dataset.intro = seen ? "skip" : "play";
    const t1 = setTimeout(() => setPhase("fade"), seen ? 0 : SHOW_MS);
    const t2 = setTimeout(() => setPhase("gone"), (seen ? 0 : SHOW_MS) + FADE_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      aria-hidden
      data-done={phase === "fade"}
      className="loader-overlay bg-pearl fixed inset-0 z-[100] flex flex-col items-center justify-center"
    >
      <div className="grid-backdrop absolute inset-0" />
      <div className="relative h-[40vh] w-full max-w-5xl">
        <LoaderParticles />
      </div>
      <p className="eyebrow relative mt-2">Senior Software Engineer</p>
      {/* Progress line */}
      <div className="relative mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-slate-200">
        <div
          className="from-electric via-cyan to-violet h-full origin-left bg-gradient-to-r"
          style={{ animation: `loader-bar ${SHOW_MS}ms cubic-bezier(.65,0,.35,1) forwards` }}
        />
      </div>
    </div>
  );
}
