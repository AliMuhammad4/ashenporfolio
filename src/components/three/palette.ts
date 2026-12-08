/**
 * palette.ts
 * Shared colour palette for every WebGL scene, plus per-section background
 * palettes for the flowing shader. Keep these in sync with globals.css tokens.
 */

import { Color } from "three";

/** Brand accents. */
export const BRAND = {
  electric: "#3B82F6",
  cyan: "#06B6D4",
  violet: "#8B5CF6",
  pearl: "#F8FAFC",
  ink: "#0F172A",
} as const;

/** Light pastel variants used for particles (bright enough to read on white). */
export const PASTELS = ["#60A5FA", "#22D3EE", "#A78BFA", "#93C5FD", "#C4B5FD", "#67E8F9"];

/**
 * Background shader palettes keyed by section id.
 * Each entry = [colorA, colorB, colorC]; the shader eases between them.
 */
export const SECTION_PALETTES: Record<string, [string, string, string]> = {
  top: ["#BFDBFE", "#A5F3FC", "#DDD6FE"],
  summary: ["#C7D2FE", "#BAE6FD", "#E9D5FF"],
  skills: ["#A5F3FC", "#BFDBFE", "#C4B5FD"],
  experience: ["#DDD6FE", "#BFDBFE", "#A5F3FC"],
  projects: ["#BAE6FD", "#E9D5FF", "#BFDBFE"],
  education: ["#C7D2FE", "#A5F3FC", "#DDD6FE"],
  contact: ["#E9D5FF", "#BAE6FD", "#BFDBFE"],
};

/** Convenience: hex → THREE.Color. */
export const toColor = (hex: string) => new Color(hex);
