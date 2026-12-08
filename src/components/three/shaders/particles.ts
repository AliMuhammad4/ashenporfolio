/**
 * particles.ts
 * GLSL for soft, round, pastel point sprites used by the hero particle field
 * and the intro loader.
 *
 * Each particle carries its own colour (attribute `color`) and a random
 * `seed` used to make it twinkle and drift independently.
 *
 * Tweak:
 *  - uSize       → base point size in pixels (scaled by DPR + distance)
 *  - twinkle     → the 0.35 amplitude in the vertex shader
 */

export const particleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float seed;
  attribute vec3 color;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    // Gentle individual drift (sin/cos with per-particle phase).
    pos.x += sin(uTime * 0.3 + seed * 6.28) * 0.08;
    pos.y += cos(uTime * 0.25 + seed * 12.0) * 0.08;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    // Size attenuation: closer = bigger. Twinkle modulates size.
    float twinkle = 0.65 + 0.35 * sin(uTime * 1.5 + seed * 40.0);
    gl_PointSize = uSize * uPixelRatio * twinkle * (6.0 / -mv.z);

    vColor = color;
    vAlpha = 0.55 + 0.45 * twinkle;
  }
`;

export const particleFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Round, feathered sprite: distance from the point centre.
    float d = length(gl_PointCoord - 0.5);
    float soft = smoothstep(0.5, 0.0, d);
    if (soft < 0.01) discard;
    // Bright core + coloured halo.
    vec3 col = mix(vColor, vec3(1.0), smoothstep(0.18, 0.0, d) * 0.6);
    gl_FragColor = vec4(col, soft * vAlpha);
  }
`;
