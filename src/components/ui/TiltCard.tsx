"use client";
/**
 * TiltCard.tsx
 * 3D tilt card with a holographic shimmer.
 *  - Pointer position → rotateX/rotateY (perspective tilt) via GSAP quickTo.
 *  - Also writes --mx / --my CSS variables used by the `.holo` sheen in globals.css.
 *  - Children can use `[transform:translateZ(40px)]` to pop out in depth.
 * Disabled on touch devices and with reduced motion (renders a flat card).
 *
 * Tweak: MAX_TILT (degrees).
 */

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";

const MAX_TILT = 10;

/** Props for {@link TiltCard}. */
export interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
}

/** Perspective-tilting glass card. Renders as an <article>. */
export default function TiltCard({ children, className = "" }: TiltCardProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || mobile) return;
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3.out" });
    gsap.set(el, { transformPerspective: 1000 });

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width; // 0..1
      const py = (e.clientY - r.top) / r.height;
      ry((px - 0.5) * MAX_TILT * 2);
      rx(-(py - 0.5) * MAX_TILT * 2);
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [reduced, mobile]);

  return (
    <article ref={ref} className={`holo glass rounded-3xl [transform-style:preserve-3d] ${className}`}>
      {children}
    </article>
  );
}
