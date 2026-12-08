"use client";
/**
 * Counter.tsx
 * Animated stat number. The final value is server-rendered (so crawlers and
 * no-JS visitors see the real number); on the client it resets to 0 and counts
 * up when scrolled into view.
 */

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import type { Stat } from "@/data/resume";

/** Renders `prefix + value + suffix` and animates the number on first view. */
export default function Counter({
  value,
  prefix = "",
  suffix = "",
}: Pick<Stat, "value" | "prefix" | "suffix">) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const obj = { n: 0 };
    el.textContent = "0";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        gsap.to(obj, {
          n: value,
          duration: 1.8, // ← count-up duration
          ease: "power2.out",
          onUpdate: () => (el.textContent = String(Math.round(obj.n))),
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return (
    <span className="tabular-nums">
      {prefix}
      <span ref={ref}>{value}</span>
      {suffix && <span className="text-[0.6em]">{suffix}</span>}
    </span>
  );
}
