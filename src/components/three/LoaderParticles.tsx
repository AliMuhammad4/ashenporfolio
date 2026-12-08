"use client";
/**
 * LoaderParticles.tsx
 * Intro animation: thousands of pastel particles fly in from a scattered cloud
 * and assemble into the name "SYED AHSAN ALI", then gently breathe.
 *
 * How it works:
 *  1. The name is drawn on an off-screen 2D canvas.
 *  2. Opaque pixels are sampled on a grid → target positions.
 *  3. A shader interpolates every particle from a random start to its target
 *     using uProgress (0 → 1) with a per-particle delay for a staggered build.
 *
 * Tweak: DURATION (seconds), SAMPLE_STEP (lower = more particles), the name text.
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, type ShaderMaterial } from "three";
import { PASTELS } from "./palette";
import { seededRandom } from "./random";

const NAME = "SYED AHSAN ALI";
const DURATION = 1.3; // seconds to assemble
const SAMPLE_STEP = 4; // px between samples on the text canvas

/* ── Shaders ─────────────────────────────────────────────────────────────── */

const vertex = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uPixelRatio;
  attribute vec3 start;
  attribute vec3 color;
  attribute float seed;
  varying vec3 vColor;
  varying float vAlpha;

  // Smooth ease-out-cubic
  float ease(float t) { return 1.0 - pow(1.0 - t, 3.0); }

  void main() {
    // Each particle starts a little later than the previous (seed-based delay).
    float t = clamp((uProgress - seed * 0.35) / 0.65, 0.0, 1.0);
    vec3 pos = mix(start, position, ease(t));
    // Slight breathing once assembled.
    pos.z += sin(uTime * 2.0 + seed * 20.0) * 0.02 * t;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (3.0 + (1.0 - t) * 4.0) * uPixelRatio;
    vColor = color;
    vAlpha = 0.35 + 0.65 * t;
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.1, d) * vAlpha);
  }
`;

/* ── Sampling the text into points ───────────────────────────────────────── */

function sampleText(widthWorld: number) {
  const canvas = document.createElement("canvas");
  const W = 1100;
  const H = 180;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.font = "700 120px 'Space Grotesk', Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(NAME, W / 2, H / 2, W - 20);

  const data = ctx.getImageData(0, 0, W, H).data;
  const targets: number[] = [];
  const scale = widthWorld / W;
  for (let y = 0; y < H; y += SAMPLE_STEP) {
    for (let x = 0; x < W; x += SAMPLE_STEP) {
      if (data[(y * W + x) * 4 + 3] > 128) targets.push((x - W / 2) * scale, (H / 2 - y) * scale, 0);
    }
  }
  return new Float32Array(targets);
}

/* ── Points mesh ─────────────────────────────────────────────────────────── */

function NameParticles() {
  const { viewport, gl } = useThree();

  const { targets, starts, colors, seeds } = useMemo(() => {
    const targets = sampleText(Math.min(viewport.width * 0.85, 12));
    const n = targets.length / 3;
    const rand = seededRandom(42);
    const starts = new Float32Array(n * 3);
    const colors = new Float32Array(n * 3);
    const seeds = new Float32Array(n);
    const c = new Color();
    for (let i = 0; i < n; i++) {
      // Random start inside a wide flattened sphere.
      starts.set([(rand() - 0.5) * 14, (rand() - 0.5) * 9, (rand() - 0.5) * 6], i * 3);
      // Colour gradient left → right across the name, with pastel jitter.
      const tx = (targets[i * 3] / (viewport.width * 0.85) + 0.5) * 2;
      c.set(PASTELS[Math.min(PASTELS.length - 1, Math.floor(tx * 1.5 + rand() * 1.5))]);
      colors.set([c.r, c.g, c.b], i * 3);
      seeds[i] = rand();
    }
    return { targets, starts, colors, seeds };
  }, [viewport.width]);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
    }),
    [gl],
  );

  const material = useRef<ShaderMaterial>(null);

  // Always mutate the uniforms owned by the live material (R3F may clone the prop object).
  useFrame((_, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;
    u.uTime.value += delta;
    // Cap delta so a slow first frame doesn't skip the whole animation.
    u.uProgress.value = Math.min(1, u.uProgress.value + Math.min(delta, 0.1) / DURATION);
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[targets, 3]} />
        <bufferAttribute attach="attributes-start" args={[starts, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

/** Canvas for the intro loader (transparent, sits on the pearl overlay). */
export default function LoaderParticles() {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 8], fov: 45 }} gl={{ alpha: true, antialias: false }}>
      <NameParticles />
    </Canvas>
  );
}
