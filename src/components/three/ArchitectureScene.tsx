"use client";
/**
 * ArchitectureScene.tsx  (v4 prototype — "living system architecture")
 * ---------------------------------------------------------------------------
 * A clean ISOMETRIC 3D architecture diagram for a Solution Architect / Team
 * Lead / Project Manager portfolio.
 *
 *   Camera ....... orthographic, isometric angle (≈35° elevation, 45° azimuth)
 *   Floor ........ faint light blueprint grid
 *   Tiers ........ frosted-glass rounded slabs stacked bottom → top:
 *                    0 Cloud base (AWS)
 *                    1 Data (PostgreSQL, MongoDB, Elasticsearch)
 *                    2 AI layer (LLM, RAG)
 *                    3 Microservices (4 small blocks)
 *                    4 API Gateway / Auth
 *                    5 Client apps (Web, Mobile)
 *   Intro ........ tiers drop in and snap into place one at a time (spring),
 *                  then thin connector pipes draw between them.
 *   Data flow .... small glowing packets travel down (requests) and up
 *                  (responses) along the pipes at a calm rhythm.
 *   PM touch ..... a ring of sprint stages (Plan → Build → Test → Release)
 *                  slowly orbiting the base + a light sweep highlighting each
 *                  tier in sequence like a deployment pipeline.
 *   Interaction .. gentle mouse parallax tilt; hovering a block lifts it and
 *                  shows a tooltip (real tech + where he used it).
 *   Exploded ..... `exploded` 0→1 spreads the tiers apart vertically.
 *
 * Labels are crisp HTML (drei <Html>) anchored to invisible group objects.
 */

import { Edges, Html, RoundedBox } from "@react-three/drei";
import { createContext, useContext } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  CanvasTexture,
  Color,
  DoubleSide,
  SRGBColorSpace,
  type Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  ShaderMaterial,
  type WebGLProgramParametersWithUniforms,
} from "three";

/* ═══════════════════════════════════════════════════════════════════════════
 * DATA — tiers bottom → top (facts from the resume)
 * ═══════════════════════════════════════════════════════════════════════════ */
interface Block {
  label: string;
  /** Tooltip: technology + where the resume says he used it. */
  tip: string;
  x: number;
  z: number;
  w: number;
  d: number;
  accent: string;
}
interface Tier {
  id: string;
  name: string;
  y: number;
  blocks: Block[];
}

const SLAB_H = 0.16;
/**
 * Vertical distance between tiers (assembled). v5: bumped 0.95 → 1.6 so the
 * stack breathes — labels of neighbouring tiers never touch.
 */
const GAP = 2.0;
/** Extra vertical spread per tier index in the exploded (skills) view. */
const EXPLODE = 0.7;

/*
 * Layout rules (v5 "spacious" pass)
 *  - Blocks inside a tier sit on a wide grid so their centre labels (which
 *    project to ~90px wide chips) can't overlap on screen: neighbours are at
 *    least ~2 world units apart along X (a diagonal on screen, so the chips
 *    also separate vertically).
 *  - Blocks are shallow in Z so a tier never covers the labels of the tier
 *    beneath it.
 */
const TIERS: Tier[] = [
  {
    id: "cloud",
    name: "Cloud",
    y: 0,
    blocks: [
      {
        label: "AWS Cloud",
        tip: "EC2, ECS, Lambda, S3, CloudFront, RDS — Senarios",
        x: 0,
        z: 0,
        w: 5.2,
        d: 3.4,
        accent: "#06B6D4",
      },
    ],
  },
  {
    id: "data",
    name: "Data",
    y: GAP,
    blocks: [
      {
        label: "PostgreSQL",
        tip: "PITB Call Center, FlexAgents, CyGov",
        x: -2,
        z: 0,
        w: 1.3,
        d: 1.7,
        accent: "#3B82F6",
      },
      { label: "MongoDB", tip: "SalesKik CRM, CyGov", x: 0, z: 0, w: 1.3, d: 1.7, accent: "#10B981" },
      { label: "Elasticsearch", tip: "Data & Search skills", x: 2, z: 0, w: 1.3, d: 1.7, accent: "#06B6D4" },
    ],
  },
  {
    id: "ai",
    name: "AI layer",
    y: GAP * 2,
    blocks: [
      {
        label: "LLM",
        tip: "ITCurves Ride Booking — Python, NER, OpenAI LLMs",
        x: -1.2,
        z: 0,
        w: 1.7,
        d: 1.7,
        accent: "#8B5CF6",
      },
      {
        label: "RAG",
        tip: "FlexAgents — modular RAG architecture (LangGraph-inspired)",
        x: 1.2,
        z: 0,
        w: 1.7,
        d: 1.7,
        accent: "#A78BFA",
      },
    ],
  },
  {
    id: "services",
    name: "Microservices",
    y: GAP * 3,
    // 2 × 2 grid (5 → 4 blocks: "Access" dropped for breathing room)
    blocks: [
      {
        label: "Agents",
        tip: "PITB Call Center — agent management",
        x: -1.25,
        z: -0.75,
        w: 1.5,
        d: 1.0,
        accent: "#6366F1",
      },
      {
        label: "Calls",
        tip: "PITB Call Center — call handling & real-time call state",
        x: 1.25,
        z: -0.75,
        w: 1.5,
        d: 1.0,
        accent: "#6366F1",
      },
      {
        label: "QA",
        tip: "PITB Call Center — QA evaluation & automated QA workflows",
        x: -1.25,
        z: 0.75,
        w: 1.5,
        d: 1.0,
        accent: "#6366F1",
      },
      {
        label: "Reports",
        tip: "PITB Call Center — performance & configurable reporting",
        x: 1.25,
        z: 0.75,
        w: 1.5,
        d: 1.0,
        accent: "#6366F1",
      },
    ],
  },
  {
    id: "gateway",
    name: "API Gateway",
    y: GAP * 4,
    blocks: [
      {
        label: "API Gateway",
        tip: "REST APIs, API Gateway, authentication & RBAC — Senarios",
        x: 0,
        z: 0,
        w: 3.4,
        d: 1.4,
        accent: "#3B82F6",
      },
    ],
  },
  {
    id: "clients",
    name: "Clients",
    y: GAP * 5,
    blocks: [
      {
        label: "Web App",
        tip: "React / Next.js / TypeScript frontends",
        x: -1.2,
        z: 0,
        w: 1.7,
        d: 1.5,
        accent: "#0EA5E9",
      },
      {
        label: "Mobile App",
        tip: "Web & mobile delivery — Mettlesol, ITCurves",
        x: 1.2,
        z: 0,
        w: 1.7,
        d: 1.5,
        accent: "#0EA5E9",
      },
    ],
  },
];

const SPRINT = ["Plan", "Build", "Test", "Release"];

/* ── Timing (seconds) ── */
const INTRO = {
  tierStagger: 0.38, // delay between tiers dropping in
  dropDuration: 0.9,
  pipesStart: 2.6, // when connector pipes start drawing
};

/** Spring-like ease with a tiny overshoot ("snap"). */
function snapEase(t: number) {
  const c = 1.25;
  const x = MathUtils.clamp(t, 0, 1) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Blueprint grid floor
 * ═══════════════════════════════════════════════════════════════════════════ */
function BlueprintFloor() {
  const uniforms = useMemo(() => ({ uColor: { value: new Color("#6366F1") } }), []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
      <planeGeometry args={[16, 16]} />
      <shaderMaterial
        vertexShader={
          /* glsl */ `
          varying vec2 vP;
          void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform vec3 uColor;
          varying vec2 vP;
          float grid(vec2 p, float s, float w) {
            vec2 g = abs(fract(p / s - 0.5) - 0.5) * s;
            float l = min(g.x, g.y);
            return 1.0 - smoothstep(0.0, w, l);
          }
          void main() {
            float minor = grid(vP, 0.5, 0.012) * 0.10;
            float major = grid(vP, 2.0, 0.02) * 0.18;
            float fade = smoothstep(8.0, 2.5, length(vP));
            gl_FragColor = vec4(uColor, (minor + major) * fade);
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
 * A frosted-glass block with an HTML label + hover tooltip
 * ═══════════════════════════════════════════════════════════════════════════ */
/* ── Frosted side tint: injected into meshPhysicalMaterial ─────────────────
 * Top faces stay white; side faces pick up a soft blue→violet gradient so the
 * slabs read as frosted glass rather than flat grey. Cached per accent. */
const frostCache = new Map<string, (shader: WebGLProgramParametersWithUniforms) => void>();
function frostCompile(accent: string) {
  const cached = frostCache.get(accent);
  if (cached) return cached;
  const tint = new Color(accent);
  const fn = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uTint = { value: tint };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFrostN;")
      .replace(
        "#include <beginnormal_vertex>",
        "#include <beginnormal_vertex>\nvFrostN = normalize(mat3(modelMatrix) * objectNormal);",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFrostN;\nuniform vec3 uTint;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float sideF = 1.0 - smoothstep(0.35, 0.9, abs(normalize(vFrostN).y));
        vec3 violetF = vec3(0.62, 0.56, 0.98);
        vec3 blueF = vec3(0.55, 0.72, 1.0);
        vec3 frostF = mix(blueF, violetF, clamp(vFrostN.x * 0.5 + 0.5, 0.0, 1.0));
        frostF = mix(frostF, uTint, 0.25);
        diffuseColor.rgb = mix(diffuseColor.rgb, frostF, sideF * 0.5);
        `,
      );
  };
  frostCache.set(accent, fn);
  return fn;
}

function GlassBlock({ block, tierIndex }: { block: Block; tierIndex: number }) {
  const g = useRef<Group>(null);
  const hover = useRef(0);
  const hovered = useRef(false);
  const tip = useRef<HTMLDivElement>(null);

  useFrame((state, delta) => {
    hover.current = MathUtils.damp(hover.current, hovered.current ? 1 : 0, 8, Math.min(delta, 0.05));
    // Very slow, tiny "breathing" float so the stack feels alive but calm.
    const bob = Math.sin(state.clock.elapsedTime * 0.6 + tierIndex * 0.9) * 0.012;
    if (g.current) g.current.position.y = hover.current * 0.14 + bob; // lift on hover
    if (tip.current) {
      tip.current.style.opacity = String(hover.current);
      tip.current.style.transform = `translate(-50%, ${(-6 + (1 - hover.current) * 6).toFixed(1)}px)`;
    }
  });

  return (
    <group ref={g} position={[block.x, SLAB_H / 2, block.z]}>
      <RoundedBox
        args={[block.w, SLAB_H + 0.12, block.d]}
        radius={0.07}
        smoothness={4}
        onPointerOver={(e) => {
          e.stopPropagation();
          hovered.current = true;
        }}
        onPointerOut={() => {
          hovered.current = false;
        }}
      >
        {/* Frosted glass: bright white, slightly translucent, soft sheen.
            (Transmission is avoided — it renders grey on a light page.) */}
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.18}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.2}
          transparent
          opacity={0.9}
          emissive="#eef2ff"
          emissiveIntensity={0.35}
          onBeforeCompile={frostCompile(block.accent)}
        />
        {/* Soft blue/violet edge outline */}
        <Edges threshold={20} color={block.accent} transparent opacity={0.55} />
      </RoundedBox>
      {/* Accent edge line on the top face */}
      <mesh position={[0, (SLAB_H + 0.12) / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[block.w * 0.86, 0.025]} />
        <meshBasicMaterial color={block.accent} transparent opacity={0.75} />
      </mesh>
      {/* Label + tooltip */}
      <Html
        center
        zIndexRange={[20, 0]}
        wrapperClass="arch-label-wrapper"
        position={[0, (SLAB_H + 0.12) / 2 + 0.01, 0]}
      >
        <div className="arch-label" style={{ ["--accent" as string]: block.accent }}>
          <span className="arch-label__dot" />
          {block.label}
          <div ref={tip} className="arch-tip">
            {block.tip}
          </div>
        </div>
      </Html>
      <TierSweep tierIndex={tierIndex} w={block.w} d={block.d} />
    </group>
  );
}

/** Light sweep across a block: highlights tiers in sequence (deployment pipeline). */
function TierSweep({ tierIndex, w, d }: { tierIndex: number; w: number; d: number }) {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uSweep: { value: -1 }, uAlpha: { value: 0 } }), []);
  useFrame(({ clock }) => {
    const cycle = 7; // seconds for a full bottom→top sweep cycle
    const t = (clock.elapsedTime % cycle) / cycle; // 0..1
    const tierT = (tierIndex + 0.5) / TIERS.length;
    const dist = Math.abs(t - tierT);
    const a = Math.max(0, 1 - dist / 0.12);
    if (mat.current) {
      mat.current.uniforms.uAlpha.value = a * 0.55;
      mat.current.uniforms.uSweep.value = ((t - tierT) / 0.12) * 0.5 + 0.5;
    }
  });
  return (
    <mesh position={[0, (SLAB_H + 0.12) / 2 + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w * 0.96, d * 0.96]} />
      <shaderMaterial
        ref={mat}
        vertexShader={
          /* glsl */ `
          varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);}
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform float uSweep; uniform float uAlpha; varying vec2 vUv;
          void main(){
            float band = exp(-pow((vUv.x - uSweep) * 5.0, 2.0));
            gl_FragColor = vec4(vec3(0.55, 0.75, 1.0), band * uAlpha);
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
 * Tier: drop-in animation + exploded offset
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
  useFrame(({ clock }) => {
    if (!g.current) return;
    if (start.current === null) start.current = clock.elapsedTime;
    let t = (clock.elapsedTime - start.current - index * INTRO.tierStagger) / INTRO.dropDuration;
    if (skip) t = 1; // skills: already assembled, only the exploded view animates
    const e = snapEase(t);
    const drop = (1 - e) * 2.2; // falls from above
    const explode = MathUtils.smoothstep(explodedRef.current ?? 0, 0, 1) * index * EXPLODE;
    g.current.position.y = tier.y + drop + explode;
    g.current.visible = t > -0.05;
    g.current.scale.setScalar(t < 0 ? 0.0001 : 1);
  });
  return (
    <group ref={g}>
      {children}
      {/* Tier name tag, to the left of the stack */}
      {showTags && (
        <Html position={[-4.1, 0.15, 4.1]} zIndexRange={[15, 0]} wrapperClass="arch-label-wrapper">
          {/* Right-aligned: the text grows leftwards, away from ring + blocks. */}
          <div className="arch-tier-tag" style={{ transform: "translateX(-100%)" }}>
            <span>{String(TIERS.length - index).padStart(2, "0")}</span>
            {tier.name}
          </div>
        </Html>
      )}
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Connector pipes between tiers + travelling data packets
 * ═══════════════════════════════════════════════════════════════════════════ */
interface Pipe {
  x: number;
  z: number;
  from: number; // tier index (lower)
  to: number; // tier index (upper)
}

/*
 * Pipes stand on the edge of blocks that exist in BOTH tiers (x = common
 * footprint, z = block front/back edge) so they connect real surfaces yet stay
 * clear of the centred labels. One pipe on the back-left, one on the
 * front-right of every tier pair (requests down / responses up).
 */
const PIPE_X = [2.0, 1.7, 1.2, 1.4, 1.4];
const PIPES: Pipe[] = PIPE_X.flatMap((x, i) => [
  { x: -x, z: 0.7, from: i, to: i + 1 },
  { x, z: -0.7, from: i, to: i + 1 },
]);

function Pipes({ explodedRef }: { explodedRef: React.RefObject<number> }) {
  const meshes = useRef<(Mesh | null)[]>([]);
  const packets = useRef<(Mesh | null)[]>([]);
  const halos = useRef<(Mesh | null)[]>([]);
  const start = useRef<number | null>(null);
  const tierY = (i: number, explode: number) => TIERS[i].y + explode * i * EXPLODE;
  const skip = useContext(SkipIntro);

  useFrame(({ clock }) => {
    if (start.current === null) start.current = clock.elapsedTime;
    const t = clock.elapsedTime - start.current;
    const explode = MathUtils.smoothstep(explodedRef.current ?? 0, 0, 1);
    PIPES.forEach((p, i) => {
      const m = meshes.current[i];
      const y0 = tierY(p.from, explode) + SLAB_H;
      const y1 = tierY(p.to, explode);
      const len = Math.max(0.001, y1 - y0);
      // Pipes draw in sequence after the tiers have landed.
      const draw = skip
        ? 1
        : MathUtils.smoothstep(t, INTRO.pipesStart + i * 0.12, INTRO.pipesStart + i * 0.12 + 0.5);
      if (m) {
        m.scale.y = len * draw;
        m.position.set(p.x, y0 + (len * draw) / 2, p.z);
      }
      // Packets: even pipes carry requests down, odd pipes responses up.
      const pk = packets.current[i];
      if (pk) {
        const speed = 0.22;
        let u = ((t - INTRO.pipesStart - 0.6) * speed + i * 0.17) % 1;
        if (u < 0) u += 1;
        const down = i % 2 === 0;
        const f = down ? 1 - u : u;
        pk.position.set(p.x, y0 + len * f, p.z);
        const fade = Math.sin(u * Math.PI); // fade in/out at the ends
        (pk.material as MeshBasicMaterial).opacity = fade * draw;
        pk.visible = draw > 0.9;
        const halo = halos.current[i];
        if (halo) {
          halo.position.copy(pk.position);
          (halo.material as MeshBasicMaterial).opacity = 0.3 * fade * draw;
          halo.visible = draw > 0.9;
        }
      }
    });
  });

  return (
    <>
      {PIPES.map((p, i) => (
        <group key={i}>
          <mesh
            ref={(m) => {
              meshes.current[i] = m;
            }}
          >
            <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
            <meshBasicMaterial color="#818CF8" transparent opacity={0.6} />
          </mesh>
          {/* Data packet (small glowing bead) */}
          <mesh
            ref={(m) => {
              packets.current[i] = m;
            }}
          >
            <sphereGeometry args={[0.07, 20, 20]} />
            <meshBasicMaterial color={i % 2 === 0 ? "#0891B2" : "#7C3AED"} transparent />
          </mesh>
          {/* Soft halo around the packet */}
          <mesh
            ref={(m) => {
              halos.current[i] = m;
            }}
          >
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? "#22D3EE" : "#A78BFA"}
              transparent
              opacity={0.28}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Sprint ring: Plan → Build → Test → Release orbiting the base slowly
 * ═══════════════════════════════════════════════════════════════════════════ */
/* ── Sprint tag drawn on a canvas-texture sprite ──────────────────────────
 * (drei <Html> dropped one of the four tags' content when several canvases
 * share the page, so the tags are rendered as lightweight sprites instead.) */
function SprintLabel({ text }: { text: string }) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    const scale = 4;
    const font = `600 ${11 * scale}px Inter, system-ui, sans-serif`;
    const ctx = c.getContext("2d")!;
    ctx.font = font;
    const tw = ctx.measureText(text).width;
    const padX = 8 * scale;
    const h = 20 * scale;
    c.width = Math.ceil(tw + padX * 2);
    c.height = h;
    ctx.font = font;
    // Pill background
    const r = h / 2;
    ctx.beginPath();
    ctx.roundRect(1, 1, c.width - 2, h - 2, r);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fill();
    ctx.lineWidth = 1.5 * scale * 0.5;
    ctx.strokeStyle = "rgba(99,102,241,0.35)";
    ctx.stroke();
    ctx.fillStyle = "#4338ca";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, c.width / 2, h / 2 + scale * 0.5);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [text]);
  const aspect = texture.image.width / texture.image.height;
  const hgt = 0.3;
  return (
    <sprite position={[0, 0.26, 0]} scale={[hgt * aspect, hgt, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </sprite>
  );
}

function SprintRing() {
  const g = useRef<Group>(null);
  const tags = useRef<(Group | null)[]>([]);
  const R = 4.5;
  useFrame(({ clock }, delta) => {
    if (g.current) g.current.rotation.y += Math.min(delta, 0.05) * 0.06;
    // Keep tags upright-ish: they are HTML so always face camera.
    void clock;
  });
  return (
    <group ref={g} position={[0, -0.25, 0]}>
      {/* Thin orbit track */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[R - 0.012, R + 0.012, 128]} />
        <meshBasicMaterial color="#6366F1" transparent opacity={0.28} side={DoubleSide} />
      </mesh>
      {/* Progress arc (accent) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[R - 0.03, R + 0.03, 128, 1, 0, Math.PI * 1.5]} />
        <meshBasicMaterial color="#3B82F6" transparent opacity={0.55} side={DoubleSide} />
      </mesh>
      {SPRINT.map((s, i) => {
        // Evenly spaced; the ring drifts slowly, so tags are small chips that
        // stay well outside the slab footprint (ring radius > base corners).
        const a = (i / SPRINT.length) * Math.PI * 2;
        return (
          <group
            key={s}
            ref={(el) => {
              tags.current[i] = el;
            }}
            position={[Math.cos(a) * R, 0, Math.sin(a) * R]}
          >
            <mesh>
              <sphereGeometry args={[0.05, 12, 12]} />
              <meshBasicMaterial color="#4F46E5" />
            </mesh>
            <SprintLabel text={s} />
          </group>
        );
      })}
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Rig: placement in the right half + mouse parallax
 * ═══════════════════════════════════════════════════════════════════════════ */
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
  const { viewport, size } = useThree();
  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const r = g.current;
    if (!r) return;
    // Exploded view (skills) needs more vertical room → zoom out a little.
    const ex = MathUtils.smoothstep(explodedRef.current ?? 0, 0, 1);
    // Fit: the stack + sprint ring spans ≈ 9 world units wide, ≈ 8.5 tall.
    const fitW = viewport.width / 13.0;
    // Exploded: top tier rises by 5 * 0.6 = 3 world units → keep it centred.
    const fitH = viewport.height / (12.8 + ex * 3.8);
    let scale: number;
    let x = 0;
    let y = 0;
    if (mode === "hero") {
      const wide = size.width >= 1024;
      if (wide) {
        // Contain inside the RIGHT ~48% of the hero, never behind the text.
        scale = Math.min((viewport.width * 0.46) / 10.4, (viewport.height * 0.88) / 14.6, 1.35);
        x = viewport.width * 0.255;
        y = -1.7;
      } else {
        // Phones: hero text starts at ~34svh, navbar covers the top ~10svh →
        // fit the diagram into that band and centre it there.
        const navBand = viewport.height * 0.1;
        const textTop = viewport.height * 0.33;
        scale = Math.min((viewport.width * 0.92) / 10.4, ((textTop - navBand) * 0.96) / 12.8);
        y = viewport.height / 2 - (navBand + textTop) / 2;
      }
    } else if (mode === "skills") {
      // Left column panel: fit width (incl. the right-aligned tier tags that
      // hang off the left side) and height (grows when exploded).
      scale = Math.min((viewport.width * 0.98) / 14.0, viewport.height / (14.4 + ex * 3.2), 1.15);
      // Keep the whole thing centred: tags widen the left side (+x shift) and
      // the exploding top tiers lift the centre of mass (follow downwards).
      x = 2.5 * scale;
      y = -(1.15 + ex * 1.75) * scale;
    } else {
      scale = Math.min(fitW, fitH, 1.1);
      y = -ex * 1.5 * scale;
    }
    r.scale.setScalar(MathUtils.damp(r.scale.x, scale, 4, d));
    r.position.x = MathUtils.damp(r.position.x, x, 3, d);
    r.position.y = MathUtils.damp(r.position.y, y, 3, d);
    // Gentle parallax tilt of the whole isometric stack.
    r.rotation.y = MathUtils.damp(r.rotation.y, state.pointer.x * 0.1, 2.5, d);
    r.rotation.x = MathUtils.damp(r.rotation.x, -state.pointer.y * 0.05, 2.5, d);
  });
  return <group ref={g}>{children}</group>;
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Canvas root
 * ═══════════════════════════════════════════════════════════════════════════ */
export type ArchMode = "hero" | "skills" | "proto";

export interface ArchitectureSceneProps {
  mode?: ArchMode;
  explodedRef?: React.RefObject<number>;
  /** Pause rendering when off-screen. */
  active?: boolean;
}

const SkipIntro = createContext(false);

export default function ArchitectureScene({
  mode = "proto",
  explodedRef,
  active = true,
}: ArchitectureSceneProps) {
  const fallback = useRef(0);
  const ex = explodedRef ?? fallback;
  return (
    <SkipIntro.Provider value={mode === "skills"}>
      <Canvas
        orthographic
        camera={{ position: [8, 7, 8], zoom: 62, near: 0.1, far: 100 }}
        frameloop={active ? "always" : "never"}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        // No filmic tone mapping: it would turn the white frosted glass grey.
        flat
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[5, 10, 4]} intensity={1.4} />
        <directionalLight position={[-6, 4, -3]} intensity={0.5} color="#C7D2FE" />
        <Rig mode={mode} explodedRef={ex}>
          <BlueprintFloor />
          <SprintRing />
          <Pipes explodedRef={ex} />
          {TIERS.map((tier, i) => (
            <TierGroup key={tier.id} tier={tier} index={i} explodedRef={ex} showTags={mode !== "hero"}>
              {tier.blocks.map((b) => (
                <GlassBlock key={b.label} block={b} tierIndex={i} />
              ))}
            </TierGroup>
          ))}
        </Rig>
      </Canvas>
    </SkipIntro.Provider>
  );
}
