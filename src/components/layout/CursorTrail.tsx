"use client";
/**
 * CursorTrail.tsx
 * Soft iridescent cursor trail drawn on a fixed 2D canvas (pointer-events: none).
 * A ring eases after the pointer, followed by a fading comet tail of pastel dots.
 * Only on fine-pointer devices and when reduced motion is NOT requested.
 *
 * Tweak: TRAIL_LENGTH, EASE (ring follow speed), colours in `hues`.
 */

import { useEffect, useRef } from "react";
import { useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";

const TRAIL_LENGTH = 22;
const EASE = 0.22;

export default function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();

  useEffect(() => {
    if (reduced || mobile) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const hues = ["59,130,246", "6,182,212", "139,92,246"];

    const pointer = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    const trail: { x: number; y: number }[] = [];
    let hovering = false; // grows the ring over links/buttons
    let raf = 0;

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      hovering = !!(e.target as Element | null)?.closest?.("a, button, input, textarea, [data-magnetic]");
    };

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      // Ring follows with easing.
      ring.x += (pointer.x - ring.x) * EASE;
      ring.y += (pointer.y - ring.y) * EASE;
      trail.unshift({ x: ring.x, y: ring.y });
      if (trail.length > TRAIL_LENGTH) trail.pop();

      // Comet tail: older points are smaller and more transparent.
      trail.forEach((p, i) => {
        const t = 1 - i / TRAIL_LENGTH;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${hues[i % 3]},${0.28 * t})`;
        ctx.arc(p.x, p.y, 5 * t + 1, 0, Math.PI * 2);
        ctx.fill();
      });

      // Outer ring.
      ctx.beginPath();
      ctx.strokeStyle = "rgba(59,130,246,0.55)";
      ctx.lineWidth = 1.5;
      ctx.arc(ring.x, ring.y, hovering ? 26 : 16, 0, Math.PI * 2);
      ctx.stroke();

      // Precise centre dot on the real pointer.
      ctx.beginPath();
      ctx.fillStyle = "rgba(139,92,246,0.9)";
      ctx.arc(pointer.x, pointer.y, 2.5, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduced, mobile]);

  if (reduced || mobile) return null;
  return (
    <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[70] h-full w-full" />
  );
}
