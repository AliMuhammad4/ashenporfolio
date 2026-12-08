"use client";
/**
 * MagneticButton.tsx
 * Wraps any link/button so it gently "sticks" to the cursor when hovered and
 * springs back with an elastic ease on leave. Disabled for reduced motion and touch.
 *
 * Tweak: `strength` (0..1) — how far the element follows the pointer.
 */

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";

/** Props for {@link MagneticButton}. */
export interface MagneticButtonProps {
  children: React.ReactNode;
  /** Follow strength, 0 = none, 1 = moves the full pointer offset. Default 0.35. */
  strength?: number;
  className?: string;
}

/** Magnetic hover wrapper for CTAs. */
export default function MagneticButton({ children, strength = 0.35, className = "" }: MagneticButtonProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || mobile) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)" });

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [reduced, mobile, strength]);

  return (
    <span ref={ref} data-magnetic className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  );
}
