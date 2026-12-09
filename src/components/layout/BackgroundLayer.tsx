/**
 * BackgroundLayer.tsx
 * Calm, full-page backdrop (replaces the old WebGL "smoke" shader):
 *   - a soft mesh gradient made of 3 pale, heavily blurred blobs that drift
 *     very slowly (CSS keyframes, GPU transforms only, low opacity);
 *   - a faint blueprint grid and a fine film grain on top.
 * Pure CSS (no JS, no WebGL), fixed behind everything, full width. Motion is
 * switched off for prefers-reduced-motion (see globals.css → "Background").
 */

export default function BackgroundLayer() {
  return (
    <div aria-hidden className="bg-mesh">
      <span className="bg-mesh__blob bg-mesh__blob--a" />
      <span className="bg-mesh__blob bg-mesh__blob--b" />
      <span className="bg-mesh__blob bg-mesh__blob--c" />
      <span className="bg-mesh__grid" />
      <span className="bg-mesh__grain" />
    </div>
  );
}
