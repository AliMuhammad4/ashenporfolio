/**
 * atom.ts
 * Custom GLSL for the atom scene. Each shader is commented; the uniforms that
 * are safe to tweak are listed in AtomScene.tsx → ATOM config.
 */

/* ── Shared noise helpers (value noise + fbm) ─────────────────────────── */
const NOISE = /* glsl */ `
  float hash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
`;

/* ── Energy-field halo around the nucleus (fresnel + animated plasma) ─── */
export const haloVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vPos = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const haloFragment = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;     // 0..1 pulse wave energy
  uniform float uOpacity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  ${NOISE}
  void main() {
    // Fresnel: bright at the silhouette (grazing angle), faint in the middle.
    float fres = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 2.4);
    // Flowing plasma pattern on the field.
    float n = fbm(vPos * 2.2 + vec3(uTime * 0.25, -uTime * 0.2, uTime * 0.15));
    // Iridescent colour cycling.
    vec3 col = mix(uColorA, uColorB, smoothstep(0.3, 0.7, n));
    col = mix(col, uColorC, 0.5 + 0.5 * sin(uTime * 0.6 + vPos.y * 3.0));
    // Soft outer falloff keeps the sphere silhouette from reading as a hard disc.
    float edge = smoothstep(0.05, 0.6, fres);
    float alpha = edge * (0.25 + n * 0.45) * uOpacity * (1.0 + uPulse * 1.5);
    gl_FragColor = vec4(col * (1.0 + uPulse), alpha);
  }
`;

/* ── Orbit ring: tube with a luminous base + travelling light streaks ─── */
export const ringVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

export const ringFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uStreakSpeed;   // how fast the light streaks travel
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  void main() {
    // u (x) runs along the ellipse, v (y) around the tube.
    float u = vUv.x;
    // Two streaks: a long soft one and a shorter bright one, offset.
    float s1 = fract(u - uTime * uStreakSpeed);
    float s2 = fract(u * 1.0 + uTime * uStreakSpeed * 0.6 + 0.5);
    float streak = pow(smoothstep(0.75, 1.0, s1), 2.0) + 0.6 * pow(smoothstep(0.9, 1.0, s2), 3.0);
    // Soft tube shading (bright centre line across the tube).
    float tube = smoothstep(0.0, 0.5, vUv.y) * smoothstep(1.0, 0.5, vUv.y);
    vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * sin(u * 6.2831));
    col = mix(col, vec3(1.0), streak * 0.6);
    float alpha = min(1.0, 0.85 * tube + streak * tube) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

/* ── Comet-trail particles behind each electron ───────────────────────── */
export const trailVertex = /* glsl */ `
  attribute float aFade;    // 1 at the head → 0 at the tail
  attribute vec3 aColor;
  uniform float uSize;
  uniform float uPixelRatio;
  varying float vFade;
  varying vec3 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.25 + 0.75 * aFade) * (6.0 / -mv.z);
    vFade = aFade;
    vColor = aColor;
  }
`;

export const trailFragment = /* glsl */ `
  varying float vFade;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.0, d);
    vec3 col = mix(vColor, vec3(1.0), vFade * 0.5);
    gl_FragColor = vec4(col, soft * vFade * 0.8);
  }
`;

/* ── Expanding energy pulse wave (ring on the screen plane) ───────────── */
export const waveVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

export const waveFragment = /* glsl */ `
  uniform float uProgress;   // 0 → 1 expansion
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    // Thin ring at radius = progress, with a faint inner glow.
    float ring = smoothstep(0.035, 0.0, abs(r - uProgress));
    float inner = smoothstep(uProgress, uProgress - 0.25, r) * 0.15;
    float fade = (1.0 - uProgress);
    vec3 col = mix(uColorA, uColorB, r);
    float a = (ring + inner) * fade * fade;
    if (a < 0.003) discard;
    gl_FragColor = vec4(col, a);
  }
`;

/* ── Drifting quantum particles (instanced, vertex-displaced) ─────────── */
export const quantumVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;
  attribute float seed;
  attribute vec3 color;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    vec3 p = position;
    // Slow orbital drift + tiny jitter.
    float a = uTime * (0.05 + seed * 0.1);
    mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
    p.xz = r * p.xz;
    p.y += sin(uTime * 0.7 + seed * 30.0) * 0.06;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vTw = 0.5 + 0.5 * sin(uTime * 2.0 + seed * 50.0);
    gl_PointSize = uSize * uPixelRatio * (0.6 + 0.6 * vTw) * (6.0 / -mv.z);
    vColor = color;
  }
`;

export const quantumFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(mix(vColor, vec3(1.0), smoothstep(0.15, 0.0, d) * 0.5), core * (0.35 + 0.4 * vTw));
  }
`;
