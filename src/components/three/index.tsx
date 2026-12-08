"use client";
/**
 * three/index.tsx
 * Lazy, client-only entry points for every WebGL scene.
 * `ssr: false` keeps three.js out of the server render and splits each scene
 * into its own chunk, so the HTML (and all ATS-readable text) ships first.
 */

import dynamic from "next/dynamic";

/** Full-page flowing pastel shader background. */
export const FlowBackground = dynamic(() => import("./FlowBackground"), { ssr: false });

/** Hero atom: glass nucleus, electron orbits, comet trails, pulse waves. */
export const AtomScene = dynamic(() => import("./AtomScene"), { ssr: false });

/** Interactive draggable skills globe. */
export const SkillsSphere = dynamic(() => import("./SkillsSphere"), { ssr: false });

/** Particle name-assembly used by the intro loader. */
export const LoaderParticles = dynamic(() => import("./LoaderParticles"), { ssr: false });
