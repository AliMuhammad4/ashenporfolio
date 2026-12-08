/**
 * flowBackground.ts
 * GLSL for the full-screen "flowing light" background.
 *
 * Technique: domain-warped fractal noise (fbm) mixes three pastel colours into
 * soft, slowly drifting silk-like bands on a near-white base. The palette is
 * driven by uniforms so the page can morph colours as sections change.
 *
 * Tweak:
 *  - uSpeed      → overall flow speed
 *  - uIntensity  → how much colour shows over the white base (0..1, keep low for a light look)
 *  - SCALE below → size of the colour bands (bigger = busier)
 */

export const flowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Plane is already in clip space (-1..1), so no camera transform needed.
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const flowFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uSpeed;
  uniform float uIntensity;
  uniform vec2  uResolution;
  uniform vec2  uMouse;      // -1..1, eased in JS
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform vec3  uColorC;

  const float SCALE = 1.25; // ← v3: larger, softer colour bands that read across the whole page
  const vec3  BASE  = vec3(0.976, 0.984, 0.996); // pearl white

  // --- Hash / value noise -------------------------------------------------
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  // --- Fractal Brownian motion: 5 octaves of noise -------------------------
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = rot * p * 2.0; a *= 0.5; }
    return v;
  }

  void main() {
    // Aspect-correct coordinates so bands are not stretched on wide screens.
    vec2 uv = vUv;
    uv.x *= uResolution.x / max(uResolution.y, 1.0);
    vec2 p = uv * SCALE + uMouse * 0.15;
    float t = uTime * uSpeed;

    // Domain warping: feed noise into noise for the liquid-silk motion.
    vec2 q = vec2(fbm(p + t * 0.6), fbm(p + vec2(5.2, 1.3) - t * 0.4));
    vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + t * 0.3),
                  fbm(p + 3.0 * q + vec2(8.3, 2.8) - t * 0.25));
    float f = fbm(p + 2.5 * r);

    // Blend the three accent colours by different warp channels.
    vec3 col = mix(uColorA, uColorB, smoothstep(0.2, 0.9, q.x));
    col = mix(col, uColorC, smoothstep(0.3, 1.0, r.y));

    // Bright iridescent ridges where the field folds.
    float ridge = pow(1.0 - abs(f - 0.5) * 2.0, 6.0);

    // v3: start the colour earlier (0.12) so the smoke covers the full width
    // instead of leaving large white patches.
    float amount = smoothstep(0.12, 0.9, f) * uIntensity;
    vec3 color = mix(BASE, col, amount);
    color += ridge * 0.06;                     // soft white glints

    // (v3: the white top vignette was removed — it made the flow invisible
    //  near the top of the page.)

    gl_FragColor = vec4(color, 1.0);
  }
`;
