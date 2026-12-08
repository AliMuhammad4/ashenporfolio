/**
 * random.ts
 * Deterministic pseudo-random generator (mulberry32).
 * Used instead of Math.random() so 3D layouts are identical on every load
 * and React render stays pure. Change the seed to get a different layout.
 */

/** Returns a function producing floats in [0, 1) from the given seed. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
