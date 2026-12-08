"use client";
/**
 * BackgroundLayer.tsx
 * Mounts the WebGL flowing background unless reduced motion is requested
 * (then the static CSS gradient on <body> is used instead).
 */

import { FlowBackground } from "@/components/three";
import { usePrefersReducedMotion } from "@/lib/hooks";

export default function BackgroundLayer() {
  const reduced = usePrefersReducedMotion();
  return reduced ? null : <FlowBackground />;
}
