"use client";
/**
 * three/index.tsx
 * Lazy, client-only entry points for every WebGL scene.
 * `ssr: false` keeps three.js out of the server render and splits each scene
 * into its own chunk, so the HTML (and all ATS-readable text) ships first.
 */

import dynamic from "next/dynamic";

/** v4 isometric "living system architecture" (hero + skills exploded view). */
export const ArchitectureScene = dynamic(() => import("./ArchitectureScene"), { ssr: false });
