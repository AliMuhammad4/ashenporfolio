"use client";
/**
 * ArchitectureScene.tsx  (v8 — "living system architecture")
 * ---------------------------------------------------------------------------
 * Isometric 3D architecture diagram for a Solution Architect / Project &
 * Delivery Lead portfolio. Used in the hero (right half) and in the Skills
 * section (sticky panel, scroll-driven exploded view).
 *
 *   Camera ....... orthographic, isometric angle (≈32° elevation, 45° azimuth).
 *   Layout ....... sibling blocks of a tier sit side by side along the SCREEN
 *                  horizontal (world (1,0,-1)), so no tier ever overlaps the
 *                  labels of the tier below it. Tiers, bottom → top:
 *                    0 AWS Cloud base
 *                    1 Data ......... PostgreSQL · MongoDB · Elasticsearch
 *                    2 AI ........... LLM · RAG
 *                    3 Services ..... Agents · Calls · QA · Reports
 *                    4 API Gateway
 *                    5 Clients ...... Web App · Mobile App
 *   Flow ......... every block is connected in a logical request flow:
 *                  clients → gateway → services → AI → data → cloud.
 *                  Thin connectors land on the BACK corner of the lower block
 *                  (never under a label) and carry calm light packets.
 *   Lifecycle .... a delivery-lifecycle orbit around the base: four glowing
 *                  arcs (Plan, Build, Test, Release) and a comet head that
 *                  travels round; the arc it passes brightens, its label
 *                  lifts, and a soft glow follows it across the grid.
 *   Polish ....... opaque frosted-glass slabs (no edge/diagonal lines), soft
 *                  drop shadows, gentle idle float, hover lift + tooltip,
 *                  spring "build" intro.
 *   Fit .......... the Rig measures the projected bounding box of the whole
 *                  scene (assembled OR exploded) every frame and scales /
 *                  centres it inside a target region, so it is never cropped
 *                  at any viewport (hero: right half, clear of the text).
 *
 * Labels are crisp HTML — plain text, no pills — rendered by React DOM in an
 * overlay above the canvas and positioned every frame by projecting anchor
 * objects (no drei <Html>: its per-label React roots raced under React 19
 * StrictMode and could drop a label).
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { createContext, useContext, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  DoubleSide,
  type Group,
  MathUtils,
  type Mesh,
  type MeshBasicMaterial,
  type Object3D,
  type MeshPhysicalMaterial,
  Quaternion,
  type ShaderMaterial,
  type Sprite,
  type SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  type WebGLProgramParametersWithUniforms,
} from "three";

/* ═══════════════════════════════════════════════════════════════════════════
 * Geometry helpers — "u" = screen-horizontal, "v" = towards the viewer
 * ═══════════════════════════════════════════════════════════════════════════ */
const S2 = Math.SQRT1_2;
/** Screen-space (u, v) → world (x, z) for the 45° isometric camera. */
function uv(u: number, v = 0): [number, number] {
  return [(u + v) * S2, (v - u) * S2];
}

/* ═══════════════════════════════════════════════════════════════════════════
 * DATA — tiers bottom → top (facts from the resume)
 * ═══════════════════════════════════════════════════════════════════════════ */
interface Block {
  id: string;
  label: string;
  /** Tooltip: technology + where the resume says he used it. */
  tip: string;
  /** Screen-horizontal position. */
  u: number;
  /** Square footprint side (world units). */
  s: number;
  accent: string;
}
interface Tier {
  id: string;
  name: string;
  y: number;
  /** Slab thickness. */
  h: number;
  blocks: Block[];
}

/** Vertical distance between tiers (assembled). */
const GAP = 2.3;
/** Extra gap between the AWS Cloud base and the data tier (clears the base + orbit). */
const BASE_GAP = 3.9;
/** Extra vertical spread per tier index in the exploded (skills) view. */
const EXPLODE = 0.8;
const BLOCK_H = 0.3;
const BASE_S = 5.2;

const TIERS: Tier[] = [
  {
    id: "cloud",
    name: "AWS Cloud",
    y: 0,
    h: 0.36,
    blocks: [
      {
        id: "aws",
        label: "AWS Cloud",
        tip: "EC2 · ECS · Lambda · S3 · CloudFront · RDS · SNS · API Gateway",
        u: 0,
        s: BASE_S,
        accent: "#0891B2",
      },
    ],
  },
  {
    id: "data",
    name: "Data",
    y: BASE_GAP,
    h: BLOCK_H,
    blocks: [
      {
        id: "pg",
        label: "PostgreSQL",
        tip: "PITB Call Center · FlexAgents · CyGov",
        u: -3.15,
        s: 2.0,
        accent: "#3B82F6",
      },
      { id: "mongo", label: "MongoDB", tip: "SalesKik CRM · CyGov", u: 0, s: 2.0, accent: "#10B981" },
      { id: "es", label: "Elasticsearch", tip: "Search & analytics", u: 3.15, s: 2.0, accent: "#06B6D4" },
    ],
  },
  {
    id: "ai",
    name: "AI layer",
    y: BASE_GAP + GAP,
    h: BLOCK_H,
    blocks: [
      {
        id: "llm",
        label: "LLM",
        tip: "ITCurves ride booking · Python, NER, OpenAI LLMs",
        u: -1.75,
        s: 1.9,
        accent: "#8B5CF6",
      },
      {
        id: "rag",
        label: "RAG",
        tip: "FlexAgents · modular RAG (LangGraph-inspired)",
        u: 1.75,
        s: 1.9,
        accent: "#A78BFA",
      },
    ],
  },
  {
    id: "services",
    name: "Microservices",
    y: BASE_GAP + GAP * 2,
    h: BLOCK_H,
    blocks: [
      { id: "agents", label: "Agents", tip: "PITB · agent management", u: -4.05, s: 1.75, accent: "#6366F1" },
      {
        id: "calls",
        label: "Calls",
        tip: "PITB · call handling & real-time call state",
        u: -1.35,
        s: 1.75,
        accent: "#6366F1",
      },
      {
        id: "qa",
        label: "QA",
        tip: "PITB · QA evaluation & automated QA workflows",
        u: 1.35,
        s: 1.75,
        accent: "#6366F1",
      },
      {
        id: "reports",
        label: "Reports",
        tip: "PITB · performance & configurable reporting",
        u: 4.05,
        s: 1.75,
        accent: "#6366F1",
      },
    ],
  },
  {
    id: "gateway",
    name: "API Gateway",
    y: BASE_GAP + GAP * 3,
    h: BLOCK_H,
    blocks: [
      {
        id: "gw",
        label: "API Gateway",
        tip: "REST APIs · authentication & RBAC · Senarios",
        u: 0,
        s: 2.5,
        accent: "#3B82F6",
      },
    ],
  },
  {
    id: "clients",
    name: "Clients",
    y: BASE_GAP + GAP * 4,
    h: BLOCK_H,
    blocks: [
      {
        id: "web",
        label: "Web App",
        tip: "React · TypeScript · Vue.js · PWA",
        u: -2.0,
        s: 2.0,
        accent: "#0EA5E9",
      },
      {
        id: "mobile",
        label: "Mobile App",
        tip: "Web & mobile delivery · Mettlesol, ITCurves",
        u: 2.0,
        s: 2.0,
        accent: "#0EA5E9",
      },
    ],
  },
];

const BLOCK_INDEX = new Map<string, { block: Block; tier: number }>();
TIERS.forEach((t, ti) => t.blocks.forEach((b) => BLOCK_INDEX.set(b.id, { block: b, tier: ti })));

/** Delivery lifecycle arcs (travel order). */
const LIFECYCLE = [
  { label: "Plan", color: "#3B82F6" },
  { label: "Build", color: "#6366F1" },
  { label: "Test", color: "#06B6D4" },
  { label: "Release", color: "#8B5CF6" },
];
/** Orbit radius (clears the base corners at BASE_S / √2 ≈ 3.96). */
const RING_R = 4.6;
const RING_Y = -0.32;
/** Seconds for the comet to travel once round the orbit. */
const RING_PERIOD = 10;
/** Screen angle φ (deg) of the centre of arc 0; the head travels towards −φ. */
const PHI0 = 225;
/** Where each arc's label sits (screen angle, deg): outside, clear of the base. */
const LABEL_PHI = [192, 135, 45, -12];

/* ── Timing (seconds) ── */
const INTRO = {
  tierStagger: 0.32, // delay between tiers landing
  dropDuration: 0.95,
  linksStart: 2.2, // when connectors start drawing
  // v15: the lifecycle ring (and its labels / comet) fades in only once the tiles have
  // landed: starts as the LAST tier lands and is fully visible shortly after.
  ringFadeStart: 5 * 0.32 + 0.95,
  ringFadeDuration: 0.9,
};

/** Spring-like ease with a tiny overshoot ("snap"). */
function snapEase(t: number) {
  const c = 1.2;
  const x = MathUtils.clamp(t, 0, 1) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
}

const SkipIntro = createContext(false);

/** DOM label elements keyed by block id / "tier:<id>" (rendered outside the canvas). */
type LabelMap = Map<string, HTMLDivElement>;
const Labels = createContext<React.RefObject<LabelMap> | null>(null);

const _p = new Vector3();
/**
 * Moves a DOM label to the screen position of `anchor`.
 * @param opacity 0..1 (intro / visibility)
 */
function placeLabel(
  el: HTMLDivElement | undefined,
  anchor: Object3D | null,
  camera: THREE_Camera,
  w: number,
  h: number,
  opacity: number,
) {
  if (!el || !anchor) return;
  _p.setFromMatrixPosition(anchor.matrixWorld).project(camera);
  const x = (_p.x * 0.5 + 0.5) * w;
  const y = (-_p.y * 0.5 + 0.5) * h;
  el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  el.style.opacity = opacity.toFixed(3);
}
type THREE_Camera = Parameters<Vector3["project"]>[0];

/** Current y of a tier, including the exploded offset. */
function tierY(i: number, ex: number) {
  return TIERS[i].y + ex * i * EXPLODE;
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Floor: faint blueprint grid + soft glow that follows the lifecycle comet
 * ═══════════════════════════════════════════════════════════════════════════ */
function BlueprintFloor({ head }: { head: React.RefObject<Vector3> }) {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color("#6366F1") },
      uGlow: { value: new Color("#22D3EE") },
      uHead: { value: new Vector3() },
    }),
    [],
  );
  useFrame(() => {
    if (mat.current) mat.current.uniforms.uHead.value.copy(head.current);
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, RING_Y - 0.06, 0]} renderOrder={-2}>
      <planeGeometry args={[20, 20]} />
      <shaderMaterial
        ref={mat}
        vertexShader={
          /* glsl */ `
          varying vec2 vP;
          void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform vec3 uColor; uniform vec3 uGlow; uniform vec3 uHead;
          varying vec2 vP;
          float grid(vec2 p, float s, float w) {
            vec2 g = abs(fract(p / s - 0.5) - 0.5) * s;
            return 1.0 - smoothstep(0.0, w, min(g.x, g.y));
          }
          void main() {
            vec2 w = vec2(vP.x, -vP.y);              // world xz
            float fade = smoothstep(8.5, 2.5, length(vP));
            float g = grid(vP, 0.5, 0.012) * 0.07 + grid(vP, 2.0, 0.02) * 0.12;
            float d = distance(w, uHead.xz);
            float glow = exp(-d * d * 0.55);           // soft pool under the comet
            float centre = exp(-dot(vP, vP) * 0.05) * 0.10;
            vec3 col = mix(uColor, uGlow, glow);
            float a = g * fade * (1.0 + glow * 2.5) + glow * 0.16 + centre;
            gl_FragColor = vec4(col, a);
          }
        `
        }
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Frosted-glass block (opaque: no sorting artefacts, no edge lines)
 * ═══════════════════════════════════════════════════════════════════════════ */
/* Top faces stay pearl white; side faces pick up a soft accent → indigo
 * gradient with a brighter rim near the top, so slabs read as frosted glass. */
const frostCache = new Map<string, (shader: WebGLProgramParametersWithUniforms) => void>();
function frostCompile(accent: string) {
  const cached = frostCache.get(accent);
  if (cached) return cached;
  const tint = new Color(accent);
  const fn = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uTint = { value: tint };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFrostN;\nvarying float vFrostY;")
      .replace(
        "#include <beginnormal_vertex>",
        "#include <beginnormal_vertex>\nvFrostN = normalize(mat3(modelMatrix) * objectNormal);\nvFrostY = position.y;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vFrostN;\nvarying float vFrostY;\nuniform vec3 uTint;",
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec3 n = normalize(vFrostN);
        float side = 1.0 - smoothstep(0.35, 0.9, abs(n.y));
        vec3 frost = mix(vec3(0.80, 0.86, 1.0), vec3(0.86, 0.83, 1.0), clamp(n.x * 0.5 + 0.5, 0.0, 1.0));
        frost = mix(frost, uTint, 0.32);
        float rim = smoothstep(-0.02, 0.12, vFrostY);   // lighter band at the top edge
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(frost, vec3(1.0), rim * 0.55), side * 0.85);
        `,
      );
  };
  frostCache.set(accent, fn);
  return fn;
}

/** Radial soft-shadow texture shared by all blocks. */
let shadowTex: CanvasTexture | null = null;
function getShadowTexture() {
  if (shadowTex) return shadowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
  g.addColorStop(0, "rgba(49,46,129,0.55)");
  g.addColorStop(0.55, "rgba(49,46,129,0.18)");
  g.addColorStop(1, "rgba(49,46,129,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  shadowTex = new CanvasTexture(c);
  return shadowTex;
}

function GlassBlock({ block, tier, tierIndex }: { block: Block; tier: Tier; tierIndex: number }) {
  const g = useRef<Group>(null);
  const mat = useRef<MeshPhysicalMaterial>(null);
  const hover = useRef(0);
  const hovered = useRef(false);
  const anchor = useRef<Object3D>(null);
  const labels = useContext(Labels);
  const [x, z] = uv(block.u);
  const isBase = tierIndex === 0;
  // Every label is centred on its tile's top face.
  const [lx, lz] = [0, 0];
  const labelPos: [number, number, number] = [lx, tier.h / 2 + 0.01, lz];

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    hover.current = MathUtils.damp(hover.current, hovered.current ? 1 : 0, 9, d);
    const el = labels?.current.get(block.id);
    const tierVisible = g.current?.parent?.parent?.visible ?? true;
    placeLabel(el, anchor.current, state.camera, state.size.width, state.size.height, tierVisible ? 1 : 0);
    const tip = el?.firstElementChild?.lastElementChild as HTMLElement | null | undefined;
    // Very slow, tiny "breathing" float so the stack feels alive but calm.
    const bob = isBase ? 0 : Math.sin(state.clock.elapsedTime * 0.55 + tierIndex * 0.9 + block.u) * 0.025;
    if (g.current) g.current.position.y = tier.h / 2 + hover.current * 0.2 + bob;
    if (mat.current) mat.current.emissiveIntensity = 0.3 + hover.current * 0.35;
    if (tip) {
      tip.style.opacity = hover.current.toFixed(3);
      tip.style.transform = `translate(-50%, ${(-4 + (1 - hover.current) * 6).toFixed(1)}px)`;
    }
    if (el) el.style.zIndex = hover.current > 0.05 ? "30" : "";
  });

  return (
    <group position={[x, 0, z]}>
      {/* Soft drop shadow just below the slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.08, -0.05, 0.08]} renderOrder={-1}>
        <planeGeometry args={[block.s * 1.55, block.s * 1.55]} />
        <meshBasicMaterial
          map={getShadowTexture()}
          transparent
          opacity={isBase ? 0.55 : 0.4}
          depthWrite={false}
        />
      </mesh>
      <group ref={g}>
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            hovered.current = true;
            document.body.style.cursor = "default";
          }}
          onPointerOut={() => {
            hovered.current = false;
          }}
        >
          <meshPhysicalMaterial
            ref={mat}
            color="#ffffff"
            roughness={0.35}
            metalness={0}
            clearcoat={0.5}
            clearcoatRoughness={0.35}
            emissive="#eef2ff"
            emissiveIntensity={0.3}
            onBeforeCompile={frostCompile(block.accent)}
          />
          <boxGeometry args={[block.s, tier.h, block.s]} />
        </mesh>
        {/* Label anchor: the base label sits near its FRONT edge so the data
            connectors (which land at the back) never cross it. */}
        <object3D ref={anchor} position={labelPos} />
      </group>
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Tier: drop-in animation + exploded offset (+ name tag in the skills view)
 * ═══════════════════════════════════════════════════════════════════════════ */
function TierGroup({
  tier,
  index,
  explodedRef,
  showTags,
  children,
}: {
  showTags: boolean;
  tier: Tier;
  index: number;
  explodedRef: React.RefObject<number>;
  children: React.ReactNode;
}) {
  const g = useRef<Group>(null);
  const start = useRef<number | null>(null);
  const skip = useContext(SkipIntro);
  const [tx, tz] = uv(-5.35);
  const tag = useRef<Object3D>(null);
  const labels = useContext(Labels);
  useFrame(({ clock, camera, size }) => {
    if (!g.current) return;
    if (showTags)
      placeLabel(labels?.current.get(`tier:${tier.id}`), tag.current, camera, size.width, size.height, 1);
    if (start.current === null) start.current = clock.elapsedTime;
    let t = (clock.elapsedTime - start.current - index * INTRO.tierStagger) / INTRO.dropDuration;
    if (skip) t = 1; // skills: already assembled, only the exploded view animates
    const e = snapEase(t);
    const drop = (1 - e) * 1.8; // settles from above
    const ex = MathUtils.smoothstep(explodedRef.current ?? 0, 0, 1);
    g.current.position.y = tierY(index, ex) + drop;
    g.current.visible = t > 0;
    g.current.scale.setScalar(MathUtils.lerp(0.92, 1, MathUtils.clamp(t, 0, 1)));
  });
  return (
    <group ref={g}>
      {children}
      {/* Tier name anchor, to the left of the stack (text grows leftwards). */}
      {showTags && <object3D ref={tag} position={[tx, 0.15, tz]} />}
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Connectors: orthogonal "bus" routing between ADJACENT tiers only.
 * ---------------------------------------------------------------------------
 * For every pair of neighbouring tiers:
 *   • a vertical drop from the BACK corner of each upper tile down to a bus,
 *   • one horizontal bus (screen-horizontal, along u) joining the drops,
 *   • a vertical drop from the bus down to the BACK corner of each lower tile.
 * Everything lives on a plane just behind the tiles' back corners, so no line
 * crosses a label. Lines are thin and faint; one subtle packet per gap travels
 * down → along the bus → down.
 * ═══════════════════════════════════════════════════════════════════════════ */
const UP = new Vector3(0, 1, 0);
const S2I = Math.SQRT1_2;

interface Seg {
  ua: number;
  ub: number;
  gap: number;
  kind: "up" | "bus" | "down";
}

const GAP_COUNT = TIERS.length - 1;

interface GapGeom {
  ui: number;
  li: number;
  upperBottom: number;
  lowerTop: number;
  busY: number;
  upperUs: number[];
  lowerUs: number[];
  /** Depth plane (v) of the connectors for this gap. */
  vb: number;
}

/** Back-corner depth of a tier's tiles (v = −s / √2). */
function backV(t: Tier) {
  return -Math.max(...t.blocks.map((b) => b.s)) * S2I;
}

const GAPS: GapGeom[] = Array.from({ length: GAP_COUNT }, (_, k) => {
  const ui = TIERS.length - 1 - k;
  const li = ui - 1;
  const upper = TIERS[ui];
  const lower = TIERS[li];
  // Upper drops leave the upper tile's underside at its back corner; lower
  // drops land on the lower tile's top at its back corner.
  const vb = Math.min(backV(upper), lower.id === "cloud" ? -2.3 : backV(lower)) - 0.02;
  return {
    ui,
    li,
    upperBottom: upper.y,
    lowerTop: lower.y + lower.h,
    busY: (upper.y + lower.y + lower.h) / 2,
    upperUs: upper.blocks.map((b) => b.u),
    lowerUs: lower.blocks.map((b) => b.u),
    vb,
  };
});

const SEGS: Seg[] = GAPS.flatMap((g, k) => {
  const all = [...g.upperUs, ...g.lowerUs];
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const out: Seg[] = [];
  if (hi - lo > 0.01) out.push({ ua: lo, ub: hi, gap: k, kind: "bus" });
  g.upperUs.forEach((u) => out.push({ ua: u, ub: u, gap: k, kind: "up" }));
  g.lowerUs.forEach((u) => out.push({ ua: u, ub: u, gap: k, kind: "down" }));
  return out;
});

function toWorld(u: number, v: number, y: number, out: Vector3) {
  const [x, z] = uv(u, v);
  out.set(x, y, z);
}

function gapLevels(g: GapGeom, ex: number) {
  const up = ex * g.ui * EXPLODE;
  const lo = ex * g.li * EXPLODE;
  return { top: g.upperBottom + up, bus: g.busY + (up + lo) / 2, bottom: g.lowerTop + lo };
}

function segEnds(sg: Seg, ex: number, a: Vector3, b: Vector3) {
  const g = GAPS[sg.gap];
  const lv = gapLevels(g, ex);
  if (sg.kind === "bus") {
    toWorld(sg.ua, g.vb, lv.bus, a);
    toWorld(sg.ub, g.vb, lv.bus, b);
  } else if (sg.kind === "up") {
    toWorld(sg.ua, g.vb, lv.top, a);
    toWorld(sg.ub, g.vb, lv.bus, b);
  } else {
    toWorld(sg.ua, g.vb, lv.bus, a);
    toWorld(sg.ub, g.vb, lv.bottom, b);
  }
}

function Connectors({ explodedRef }: { explodedRef: React.RefObject<number> }) {
  const lines = useRef<(Mesh | null)[]>([]);
  const packets = useRef<(Mesh | null)[]>([]);
  const start = useRef<number | null>(null);
  const skip = useContext(SkipIntro);
  const tmp = useMemo(
    () => ({ a: new Vector3(), b: new Vector3(), dir: new Vector3(), q: new Quaternion() }),
    [],
  );

  useFrame(({ clock }) => {
    if (start.current === null) start.current = clock.elapsedTime;
    const t = clock.elapsedTime - start.current;
    const ex = MathUtils.smoothstep(explodedRef.current ?? 0, 0, 1);
    SEGS.forEach((sg, i) => {
      const { a, b, dir, q } = tmp;
      segEnds(sg, ex, a, b);
      dir.subVectors(b, a);
      const len = dir.length();
      dir.normalize();
      const delay = INTRO.linksStart + sg.gap * 0.18;
      const draw = skip ? 1 : MathUtils.smoothstep(t, delay, delay + 0.6);
      const m = lines.current[i];
      if (m) {
        q.setFromUnitVectors(UP, dir);
        m.quaternion.copy(q);
        m.scale.set(1, Math.max(0.0001, len * draw), 1);
        m.position.copy(a).addScaledVector(dir, (len * draw) / 2);
        m.visible = draw > 0.001;
      }
    });
    for (let k = 0; k < GAP_COUNT; k++) {
      const pk = packets.current[k];
      if (!pk) continue;
      const g = GAPS[k];
      const lv = gapLevels(g, ex);
      const uTop = g.upperUs[k % g.upperUs.length];
      const uBot = g.lowerUs[(k + 1) % g.lowerUs.length];
      const d1 = lv.top - lv.bus;
      const d2 = Math.abs(uBot - uTop);
      const d3 = lv.bus - lv.bottom;
      const total = d1 + d2 + d3;
      const delay = INTRO.linksStart + k * 0.18 + 0.6;
      let cyc = ((t - delay) * 0.6) / Math.max(total, 0.1) + k * 0.37;
      cyc -= Math.floor(cyc);
      const dist = cyc * total;
      let u = uTop;
      let y = lv.top;
      if (dist <= d1) {
        y = lv.top - dist;
      } else if (dist <= d1 + d2) {
        u = uTop + (uBot - uTop) * ((dist - d1) / Math.max(d2, 1e-4));
        y = lv.bus;
      } else {
        u = uBot;
        y = lv.bus - (dist - d1 - d2);
      }
      toWorld(u, g.vb, y, pk.position);
      const live = skip || t > delay;
      pk.visible = live;
      (pk.material as MeshBasicMaterial).opacity = live ? 0.65 * Math.sqrt(Math.sin(cyc * Math.PI)) : 0;
    }
  });

  return (
    <>
      {SEGS.map((_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            lines.current[i] = m;
          }}
        >
          <cylinderGeometry args={[0.01, 0.01, 1, 6]} />
          <meshBasicMaterial color="#818CF8" transparent opacity={0.45} depthWrite={false} />
        </mesh>
      ))}
      {Array.from({ length: GAP_COUNT }, (_, k) => (
        <mesh
          key={`p${k}`}
          ref={(m) => {
            packets.current[k] = m;
          }}
        >
          <sphereGeometry args={[0.045, 14, 14]} />
          <meshBasicMaterial color="#6366F1" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Delivery lifecycle orbit: glowing arcs + travelling comet head
 * ═══════════════════════════════════════════════════════════════════════════ */
/** Plain-text label sprite (canvas texture with a soft white halo — no pill). */
function useLabelTexture(text: string, color: string) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    const k = 4;
    const font = `700 ${12 * k}px Inter, system-ui, sans-serif`;
    const ctx = c.getContext("2d")!;
    ctx.font = font;
    const tw = ctx.measureText(text.toUpperCase()).width + text.length * 1.6 * k;
    c.width = Math.ceil(tw + 16 * k);
    c.height = 26 * k;
    ctx.font = font;
    ctx.letterSpacing = `${1.6 * k}px`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 6 * k;
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.strokeText(text.toUpperCase(), c.width / 2, c.height / 2 + k);
    ctx.fillStyle = color;
    ctx.fillText(text.toUpperCase(), c.width / 2, c.height / 2 + k);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [text, color]);
}

function LifecycleLabel({ index, glow }: { index: number; glow: React.RefObject<number[]> }) {
  const s = LIFECYCLE[index];
  const tex = useLabelTexture(s.label, s.color);
  const ref = useRef<Sprite>(null);
  const phi = MathUtils.degToRad(LABEL_PHI[index]);
  const r = RING_R + 0.55;
  const [x, z] = uv(Math.cos(phi) * r, Math.sin(phi) * r);
  const aspect = tex.image.width / tex.image.height;
  const hgt = 0.56;
  useFrame(() => {
    const k = glow.current[index];
    if (!ref.current) return;
    ref.current.position.y = 0.2 + k * 0.32; // label lifts as the comet passes
    const sc = 1 + k * 0.14;
    ref.current.scale.set(hgt * aspect * sc, hgt * sc, 1);
    (ref.current.material as SpriteMaterial).opacity = 0.72 + k * 0.28;
  });
  return (
    <sprite ref={ref} position={[x, 0.2, z]} scale={[hgt * aspect, hgt, 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} />
    </sprite>
  );
}

/** Soft round glow texture for the comet head. */
function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(165,243,252,0.9)");
    g.addColorStop(0.45, "rgba(99,102,241,0.35)");
    g.addColorStop(1, "rgba(99,102,241,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
}

function LifecycleOrbit({ head }: { head: React.RefObject<Vector3> }) {
  const ringMat = useRef<ShaderMaterial>(null);
  const group = useRef<Group>(null);
  const skip = useContext(SkipIntro);
  const introStart = useRef<number | null>(null);
  const comet = useRef<Sprite>(null);
  const core = useRef<Mesh>(null);
  const glow = useRef<number[]>([0, 0, 0, 0]);
  const glowTex = useGlowTexture();
  const uniforms = useMemo(
    () => ({
      uR: { value: RING_R },
      uHead: { value: MathUtils.degToRad(PHI0) },
      uPhi0: { value: MathUtils.degToRad(PHI0) },
      uGlow: { value: [0, 0, 0, 0] },
      uFade: { value: 0 },
      uCol: { value: LIFECYCLE.map((s) => new Color(s.color)) },
    }),
    [],
  );

  useFrame(({ clock }, delta) => {
    const d = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    // Head screen-angle φ (radians), travelling towards −φ.
    const phi = MathUtils.degToRad(PHI0 + 45) - (t / RING_PERIOD) * Math.PI * 2;
    const [hx, hz] = uv(Math.cos(phi) * RING_R, Math.sin(phi) * RING_R);
    head.current.set(hx, RING_Y, hz);
    // Which arc is the head in? Arc i spans PHI0 − 90i ± 45°.
    const rel = MathUtils.euclideanModulo(MathUtils.degToRad(PHI0 + 45) - phi, Math.PI * 2);
    const active = Math.floor(rel / (Math.PI / 2)) % 4;
    for (let i = 0; i < 4; i++) {
      glow.current[i] = MathUtils.damp(glow.current[i], i === active ? 1 : 0, 3.2, d);
    }
    // v15 intro: hidden until the tiles have landed, then a smooth fade-in.
    if (introStart.current === null) introStart.current = t;
    const fade = skip
      ? 1
      : MathUtils.smoothstep(
          t - introStart.current,
          INTRO.ringFadeStart,
          INTRO.ringFadeStart + INTRO.ringFadeDuration,
        );
    if (group.current) group.current.visible = fade > 0.001;
    if (ringMat.current) {
      ringMat.current.uniforms.uHead.value = phi;
      ringMat.current.uniforms.uGlow.value = glow.current;
      ringMat.current.uniforms.uFade.value = fade;
    }
    if (comet.current) {
      comet.current.position.set(hx, RING_Y + 0.02, hz);
      const pulse = 1 + Math.sin(t * 3) * 0.06;
      comet.current.scale.setScalar(0.95 * pulse);
    }
    if (core.current) core.current.position.set(hx, RING_Y + 0.02, hz);
  });

  return (
    <group ref={group} visible={skip}>
      {/* Arcs: one ring mesh, shaded per segment (gaps, glow, comet trail). */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, RING_Y, 0]}>
        <ringGeometry args={[RING_R - 0.32, RING_R + 0.32, 256, 1]} />
        <shaderMaterial
          ref={ringMat}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={DoubleSide}
          vertexShader={
            /* glsl */ `
            varying vec2 vP;
            void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
          `
          }
          fragmentShader={
            /* glsl */ `
            #define TAU 6.28318530718
            uniform float uR; uniform float uHead; uniform float uPhi0;
            uniform float uGlow[4]; uniform vec3 uCol[4]; uniform float uFade;
            varying vec2 vP;
            void main() {
              // local (x, y) → world (x, -y) → screen angle φ in the (u, v) plane
              float wx = vP.x; float wz = -vP.y;
              float u = (wx - wz) * 0.70710678; float v = (wx + wz) * 0.70710678;
              float phi = atan(v, u);
              float r = length(vP);
              // Arc index: arc i is centred on uPhi0 − i·90°.
              float rel = mod(uPhi0 + TAU / 8.0 - phi, TAU);
              float seg = floor(rel / (TAU / 4.0));
              float within = rel - seg * (TAU / 4.0);
              float gap = smoothstep(0.03, 0.10, within) * smoothstep(TAU / 4.0 - 0.03, TAU / 4.0 - 0.10, within);
              int si = int(seg);
              vec3 col = uCol[0]; float g = uGlow[0];
              if (si == 1) { col = uCol[1]; g = uGlow[1]; }
              else if (si == 2) { col = uCol[2]; g = uGlow[2]; }
              else if (si == 3) { col = uCol[3]; g = uGlow[3]; }
              // Comet trail: bright right behind the head, fading over ~70°.
              float behind = mod(phi - uHead, TAU);
              float trail = exp(-behind * 2.6);
              float dr = abs(r - uR);
              float core = 1.0 - smoothstep(0.012, 0.03 + g * 0.012, dr);
              float halo = exp(-dr * dr * 90.0) * (0.25 + g * 0.55 + trail * 0.6);
              float a = gap * (core * (0.42 + g * 0.45 + trail * 0.5) + halo * 0.55);
              vec3 c = mix(col, vec3(0.85, 0.98, 1.0), trail * 0.55);
              gl_FragColor = vec4(c, a * uFade);
            }
          `
          }
        />
      </mesh>
      {/* Comet head: white core + soft cyan/indigo glow */}
      <mesh ref={core}>
        <sphereGeometry args={[0.07, 20, 20]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <sprite ref={comet}>
        <spriteMaterial
          map={glowTex}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          opacity={0.9}
        />
      </sprite>
      {LIFECYCLE.map((s, i) => (
        <LifecycleLabel key={s.label} index={i} glow={glow} />
      ))}
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Rig: fit-to-bounds (never cropped) + gentle pointer parallax
 * ═══════════════════════════════════════════════════════════════════════════ */
export type ArchMode = "hero" | "skills" | "proto";

/** Key points of the scene (local coords) used to measure its bounds. */
function boundsPoints(ex: number, tags: boolean, out: Vector3[]) {
  let n = 0;
  const push = (x: number, y: number, z: number) => {
    if (!out[n]) out[n] = new Vector3();
    out[n++].set(x, y, z);
  };
  TIERS.forEach((t, ti) => {
    const y = tierY(ti, ex);
    t.blocks.forEach((b) => {
      const [x, z] = uv(b.u);
      const h = b.s / 2;
      for (const [dx, dz] of [
        [-h, -h],
        [h, -h],
        [-h, h],
        [h, h],
      ]) {
        push(x + dx, y, z + dz);
        push(x + dx, y + t.h + 0.25, z + dz); // + hover lift
      }
    });
    if (tags) {
      const [tx, tz] = uv(-5.35);
      push(tx, y, tz);
    }
  });
  // Lifecycle orbit + its labels
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = RING_R + 0.35;
    push(Math.cos(a) * r, RING_Y, Math.sin(a) * r);
  }
  LABEL_PHI.forEach((deg) => {
    const p = MathUtils.degToRad(deg);
    const [x, z] = uv(Math.cos(p) * (RING_R + 1.1), Math.sin(p) * (RING_R + 0.7));
    push(x, 0.7, z);
  });
  return n;
}

function Rig({
  children,
  mode,
  explodedRef,
}: {
  children: React.ReactNode;
  mode: ArchMode;
  explodedRef: React.RefObject<number>;
}) {
  const g = useRef<Group>(null);
  const { size, camera, gl } = useThree();
  const inited = useRef(false);
  const rootEl = useMemo(() => gl.domElement.closest<HTMLElement>(".arch-root"), [gl]);
  const tmp = useMemo(
    () => ({
      pts: [] as Vector3[],
      right: new Vector3(),
      up: new Vector3(),
      fwd: new Vector3(),
    }),
    [],
  );

  useFrame((state, delta) => {
    const r = g.current;
    if (!r) return;
    const d = Math.min(delta, 0.05);
    const ex = MathUtils.smoothstep(explodedRef.current ?? 0, 0, 1);
    const zoom = (camera as { zoom?: number }).zoom ?? 1;
    camera.matrixWorld.extractBasis(tmp.right, tmp.up, tmp.fwd);

    // 1. Projected bounds (view units, at scale 1).
    const n = boundsPoints(ex, mode === "skills", tmp.pts);
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    for (let i = 0; i < n; i++) {
      const p = tmp.pts[i];
      const vx = p.dot(tmp.right);
      const vy = p.dot(tmp.up);
      minX = Math.min(minX, vx);
      maxX = Math.max(maxX, vx);
      minY = Math.min(minY, vy);
      maxY = Math.max(maxY, vy);
    }

    // 2. Target region in canvas pixels (+ pixel margins for HTML labels).
    const W = size.width;
    const H = size.height;
    let x0 = 0,
      x1 = W,
      y0 = 0,
      y1 = H;
    let maxPx = 90; // max pixels per world unit (keeps it elegant on 2560)
    if (mode === "hero") {
      if (W >= 1024) {
        // Same container as the hero text (max-w 96rem, px-6); use its right half.
        const cw = Math.min(W, 1536);
        const cl = (W - cw) / 2 + 24;
        const cr = (W + cw) / 2 - 24;
        x0 = cl + (cr - cl) * 0.53;
        x1 = cr;
        y0 = 92; // below the navbar
        y1 = H - 64; // above the scroll cue
      } else {
        // Tablets / phones: the band between the navbar and the hero text
        // (measured live, so the diagram fills that band and never overlaps it).
        x0 = 12;
        x1 = W - 12;
        y0 = 78;
        y1 = Math.max(y0 + 120, H * 0.32);
        const copy = document.querySelector("[data-hero-copy]");
        if (copy) {
          const top = copy.getBoundingClientRect().top - gl.domElement.getBoundingClientRect().top;
          y1 = Math.max(y0 + 120, Math.min(H - 24, top - 20));
        }
        maxPx = 60;
      }
    } else if (mode === "skills") {
      x0 = 8;
      x1 = W - 8;
      y0 = 8;
      y1 = H - 8;
    }
    const small = W < 768;
    let mL = mode === "skills" && !small ? 150 : small ? 6 : 44; // tier tags hang off the left
    // v14 (skills): the tier-name tags hang to the LEFT of their anchors. The canvas can be a
    // narrow column (e.g. 484px at a 1024px window), so size the left margin from the widest
    // tag actually rendered instead of a fixed value that assumed a wide canvas.
    if (mode === "skills") {
      let tagW = 0;
      rootEl?.querySelectorAll<HTMLElement>(".arch-tier-tag").forEach((t) => {
        tagW = Math.max(tagW, t.offsetWidth);
      });
      if (tagW > 0) mL = tagW + 22;
    }
    const mR = small ? 6 : 44;
    const mT = small ? 6 : 40; // tooltip room above the top tier
    const mB = small ? 4 : 18;
    const rw = Math.max(40, x1 - x0 - mL - mR);
    const rh = Math.max(40, y1 - y0 - mT - mB);
    const scale = Math.min(rw / ((maxX - minX) * zoom), rh / ((maxY - minY) * zoom), maxPx / zoom);

    // 3. Offset so the bounds' centre lands on the region's centre.
    const cxPx = x0 + mL + rw / 2;
    const cyPx = y0 + mT + rh / 2;
    const dx = (cxPx - W / 2) / zoom - ((minX + maxX) / 2) * scale;
    const dy = (H / 2 - cyPx) / zoom - ((minY + maxY) / 2) * scale;

    // Too small for readable labels (tablets/phones): hide them, keep the diagram.
    const compact = mode === "hero" && W < 640 && scale * zoom < 24;
    const root = gl.domElement.closest(".arch-root");
    if (root && root.classList.contains("arch-root--compact") !== compact) {
      root.classList.toggle("arch-root--compact", compact);
    }

    const k = inited.current ? 1 : 0; // first frame: snap, afterwards: damp
    inited.current = true;
    const s = k ? MathUtils.damp(r.scale.x, scale, 5, d) : scale;
    // Labels are sized in world units → scale their font with the scene (px per unit).
    rootEl?.style.setProperty("--arch-k", (s * zoom).toFixed(3));
    r.scale.setScalar(s);
    const tx = tmp.right.x * dx + tmp.up.x * dy;
    const ty = tmp.right.y * dx + tmp.up.y * dy;
    const tz = tmp.right.z * dx + tmp.up.z * dy;
    r.position.set(
      k ? MathUtils.damp(r.position.x, tx, 5, d) : tx,
      k ? MathUtils.damp(r.position.y, ty, 5, d) : ty,
      k ? MathUtils.damp(r.position.z, tz, 5, d) : tz,
    );
    // Gentle parallax tilt (small, so the fit margin covers it).
    r.rotation.y = MathUtils.damp(r.rotation.y, state.pointer.x * 0.06, 2.5, d);
    r.rotation.x = MathUtils.damp(r.rotation.x, -state.pointer.y * 0.03, 2.5, d);
  });
  return <group ref={g}>{children}</group>;
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Canvas root
 * ═══════════════════════════════════════════════════════════════════════════ */
export interface ArchitectureSceneProps {
  mode?: ArchMode;
  explodedRef?: React.RefObject<number>;
  /** Pause rendering when off-screen. */
  active?: boolean;
}

function Scene({ mode, explodedRef }: { mode: ArchMode; explodedRef: React.RefObject<number> }) {
  const head = useRef(new Vector3());
  return (
    <Rig mode={mode} explodedRef={explodedRef}>
      <BlueprintFloor head={head} />
      <LifecycleOrbit head={head} />
      <Connectors explodedRef={explodedRef} />
      {TIERS.map((tier, i) => (
        <TierGroup key={tier.id} tier={tier} index={i} explodedRef={explodedRef} showTags={mode === "skills"}>
          {tier.blocks.map((b) => (
            <GlassBlock key={b.id} block={b} tier={tier} tierIndex={i} />
          ))}
        </TierGroup>
      ))}
    </Rig>
  );
}

export default function ArchitectureScene({
  mode = "proto",
  explodedRef,
  active = true,
}: ArchitectureSceneProps) {
  const fallback = useRef(0);
  const ex = explodedRef ?? fallback;
  const labelEls = useRef<LabelMap>(new Map());
  const reg = (key: string) => (el: HTMLDivElement | null) => {
    if (el) labelEls.current.set(key, el);
    else labelEls.current.delete(key);
  };
  return (
    <div className="arch-root">
      <SkipIntro.Provider value={mode === "skills"}>
        <Labels.Provider value={labelEls}>
          <Canvas
            orthographic
            camera={{ position: [8, 7, 8], zoom: 50, near: 0.1, far: 100 }}
            frameloop={active ? "always" : "never"}
            dpr={[1, 2]}
            gl={{ antialias: true, alpha: true }}
            // No filmic tone mapping: it would turn the white frosted glass grey.
            flat
          >
            <ambientLight intensity={1.15} />
            <directionalLight position={[5, 10, 4]} intensity={1.3} />
            <directionalLight position={[-6, 4, -3]} intensity={0.45} color="#C7D2FE" />
            <Scene mode={mode} explodedRef={ex} />
          </Canvas>
        </Labels.Provider>
      </SkipIntro.Provider>
      {/* HTML label overlay (plain text; positioned every frame from 3D anchors). */}
      <div className="arch-labels" aria-hidden>
        {TIERS.flatMap((t, ti) =>
          t.blocks.map((b) => (
            <div key={b.id} ref={reg(b.id)} className="arch-label-wrapper" style={{ opacity: 0 }}>
              <div
                className={ti === 0 ? "arch-label arch-label--base" : "arch-label"}
                style={{ ["--accent" as string]: b.accent }}
              >
                {b.label}
                <div className="arch-tip">{b.tip}</div>
              </div>
            </div>
          )),
        )}
        {mode === "skills" &&
          TIERS.map((t) => (
            <div key={t.id} ref={reg(`tier:${t.id}`)} className="arch-label-wrapper" style={{ opacity: 0 }}>
              <div className="arch-tier-tag">{t.name}</div>
            </div>
          ))}
      </div>
    </div>
  );
}
