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
 *
 * v2 sequence (one progress value 0→1 over DURATION):
 *   0.00–0.40  particles condense from a scattered cloud into a glowing NUCLEUS at the centre
 *   0.40–0.55  energy burst: the nucleus flashes and particles shoot outward
 *   0.55–1.00  particles settle into the NAME "SYED AHSAN ALI" while electron
 *              orbits (glowing ellipses + racing electrons) spin up around it
 *
 * Tweak: DURATION (seconds), SAMPLE_STEP (lower = more particles), the name text.
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type * as THREE from "three";
import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  Mesh,
  MeshBasicMaterial,
  type ShaderMaterial,
  TubeGeometry,
  Vector3,
} from "three";
import { PASTELS } from "./palette";
import { seededRandom } from "./random";

const NAME = "SYED AHSAN ALI";
const DURATION = 2.0; // seconds for the full condense → burst → name sequence
const SAMPLE_STEP = 4; // px between samples on the text canvas

/* ── Shaders ─────────────────────────────────────────────────────────────── */

const vertex = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uPixelRatio;
  attribute vec3 start;
  attribute vec3 nucleus;
  attribute vec3 color;
  attribute float seed;
  varying vec3 vColor;
  varying float vAlpha;

  float easeOut(float t) { return 1.0 - pow(1.0 - t, 3.0); }
  float easeInOut(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

  void main() {
    // Phase 1: cloud → nucleus (staggered by seed).
    float t1 = clamp((uProgress - seed * 0.12) / 0.30, 0.0, 1.0);
    // Phase 2: nucleus → name (staggered).
    float t2 = clamp((uProgress - 0.5 - seed * 0.15) / 0.35, 0.0, 1.0);

    vec3 pos = mix(start, nucleus, easeOut(t1));
    // Burst: push outward radially right after the condensation.
    float burst = smoothstep(0.38, 0.45, uProgress) * (1.0 - smoothstep(0.45, 0.58, uProgress));
    pos += normalize(nucleus + vec3(0.001)) * burst * (0.6 + seed * 0.8);
    pos = mix(pos, position, easeInOut(t2));

    // Breathing once assembled.
    pos.z += sin(uTime * 2.0 + seed * 20.0) * 0.02 * t2;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = 3.2 + (1.0 - t2) * 3.0 + burst * 4.0;
    gl_PointSize = size * uPixelRatio;
    vColor = color;
    vAlpha = 0.4 + 0.6 * t1;
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(mix(vColor, vec3(1.0), smoothstep(0.15, 0.0, d) * 0.4), smoothstep(0.5, 0.08, d) * vAlpha);
  }
`;

/* Orbit ring + electrons shader (drawn as lines → glowing ellipses) */
const orbitVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const orbitFragment = /* glsl */ `
  uniform float uSpin;    // 0 → 1 spin-up
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float streak = pow(smoothstep(0.7, 1.0, fract(vUv.x * 2.0 - uTime * 0.5)), 2.0);
    float a = uSpin * (0.35 + streak);
    gl_FragColor = vec4(mix(uColor, vec3(1.0), streak * 0.5), a);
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

/* ── Electron orbits that spin up after the burst ─────────────────────── */

const ORBITS: [number, number, number, string][] = [
  // [semi-major, semi-minor, z-rotation, colour]
  [3.6, 1.25, 0.45, "#3B82F6"],
  [3.6, 1.25, 0.45 + Math.PI / 3, "#06B6D4"],
  [3.6, 1.25, 0.45 - Math.PI / 3, "#8B5CF6"],
];

function OrbitRing({ a, b, rot, color }: { a: number; b: number; rot: number; color: string }) {
  const ringMat = useRef<ShaderMaterial>(null);
  const electron = useRef<Mesh>(null);
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const t = (i / 128) * Math.PI * 2;
      pts.push(new Vector3(Math.cos(t) * a, Math.sin(t) * b, 0));
    }
    return new TubeGeometry(new CatmullRomCurve3(pts, true), 200, 0.008, 6, true);
  }, [a, b]);
  const angle = useRef(0);

  useFrame((_, delta) => {
    const u = ringMat.current?.uniforms;
    if (u) {
      u.uTime.value += delta;
      // Spin-up starts after the burst (uProgress ≈ 0.45) — driven by the shared progress below.
      u.uSpin.value = Math.min(1, Math.max(0, (loaderProgress - 0.42) / 0.2));
    }
    const speed = Math.min(1, Math.max(0, (loaderProgress - 0.42) / 0.3));
    angle.current += delta * 1.4 * speed * speed;
    if (electron.current) {
      electron.current.position.set(Math.cos(angle.current) * a, Math.sin(angle.current) * b, 0);
      (electron.current.material as MeshBasicMaterial).opacity = speed;
    }
  });

  return (
    <group rotation={[0.2, 0, rot]}>
      <mesh geometry={geo}>
        <shaderMaterial
          ref={ringMat}
          vertexShader={orbitVertex}
          fragmentShader={orbitFragment}
          uniforms={{ uSpin: { value: 0 }, uTime: { value: 0 }, uColor: { value: new Color(color) } }}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh ref={electron}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color={color} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Shared loader progress (written by NameParticles each frame, read by orbits). */
let loaderProgress = 0;

/* ── Points mesh ─────────────────────────────────────────────────────────── */

function NameParticles() {
  const { viewport, gl } = useThree();

  const { targets, starts, nuclei, colors, seeds } = useMemo(() => {
    const targets = sampleText(Math.min(viewport.width * 0.85, 12));
    const n = targets.length / 3;
    const rand = seededRandom(42);
    const starts = new Float32Array(n * 3);
    const nuclei = new Float32Array(n * 3);
    const colors = new Float32Array(n * 3);
    const seeds = new Float32Array(n);
    const c = new Color();
    for (let i = 0; i < n; i++) {
      // Random start inside a wide flattened sphere.
      starts.set([(rand() - 0.5) * 14, (rand() - 0.5) * 9, (rand() - 0.5) * 6], i * 3);
      // Nucleus: dense cluster at centre.
      const r = Math.pow(rand(), 0.5) * 0.55;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      nuclei.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)], i * 3);
      // Colour gradient left → right across the name, with pastel jitter.
      const tx = (targets[i * 3] / (viewport.width * 0.85) + 0.5) * 2;
      c.set(PASTELS[Math.min(PASTELS.length - 1, Math.floor(tx * 1.5 + rand() * 1.5))]);
      colors.set([c.r, c.g, c.b], i * 3);
      seeds[i] = rand();
    }
    return { targets, starts, nuclei, colors, seeds };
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
    loaderProgress = u.uProgress.value;
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[targets, 3]} />
        <bufferAttribute attach="attributes-start" args={[starts, 3]} />
        <bufferAttribute attach="attributes-nucleus" args={[nuclei, 3]} />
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
      {ORBITS.map(([a, b, rot, color], i) => (
        <OrbitRing key={i} a={a} b={b} rot={rot} color={color} />
      ))}
    </Canvas>
  );
}
