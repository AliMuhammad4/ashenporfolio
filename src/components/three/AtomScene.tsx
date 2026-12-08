"use client";
/**
 * AtomScene.tsx  (v2 — atom / nucleus theme)
 * ---------------------------------------------------------------------------
 * The hero centrepiece: a living 3D ATOM.
 *
 *   Nucleus ........ cluster of iridescent glass spheres (protons/neutrons in
 *                    blue, cyan, violet) that breathe softly and can split into
 *                    two lobes, then recombine, as the user scrolls.
 *   Halo ........... energy-field shader around the nucleus (fresnel rim +
 *                    animated plasma + iridescent colour cycling).
 *   Orbits ......... 4 tilted elliptical rings drawn as thin tubes with
 *                    travelling light streaks (custom shader).
 *   Electrons ...... glowing pearls racing along each orbit, leaving a comet
 *                    trail (a chain of fading point sprites). They speed up
 *                    when the cursor is near the atom.
 *   Quantum dust ... slow-drifting spark particles around the atom.
 *   Pulse waves .... hover / click sends expanding energy rings outward.
 *
 * Scroll storytelling (values come from lib/atomState.ts, written by GSAP
 * ScrollTrigger in components/layout/AtomScrollSync.tsx):
 *   story 0.0→0.5  orbits expand + quantum shell becomes denser
 *   story 0.5→1.0  nucleus splits into two lobes, then recombines
 *   fade  1→0      atom dissolves before the Projects section
 *
 * Backgrounds: transparent canvas over the flowing shader background.
 */

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Euler,
  type Group,
  InstancedMesh,
  MathUtils,
  Mesh,
  Object3D,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
} from "three";
import { atomState } from "@/lib/atomState";
import { PASTELS } from "./palette";
import { seededRandom } from "./random";
import {
  haloFragment,
  haloVertex,
  quantumFragment,
  quantumVertex,
  ringFragment,
  ringVertex,
  trailFragment,
  trailVertex,
  waveFragment,
  waveVertex,
} from "./shaders/atom";

/* ═══════════════════════════════════════════════════════════════════════════
 * TWEAKABLE CONSTANTS — change these to art-direct the atom
 * ═══════════════════════════════════════════════════════════════════════════ */
export const ATOM = {
  /** Overall scale of the atom on desktop (phones use MOBILE.scale). */
  scale: 0.92,
  /** Horizontal placement: fraction of viewport width to push the atom right on wide screens. */
  offsetX: 0.23,
  /** Atom opacity during the scroll story (after the hero) so text stays readable. */
  storyOpacity: 0.5,
  nucleus: {
    count: 14, // number of nucleon spheres
    radius: 0.3, // size of each nucleon
    spread: 0.5, // how tightly packed the cluster is
    pulseSpeed: 1.4, // breathing speed
    pulseAmount: 0.035, // breathing amplitude
    splitDistance: 0.55, // how far the two lobes separate when split
  },
  halo: { radius: 1.25, opacity: 0.55 },
  orbits: [
    // tilt = rotation (x, y, z) in radians; a/b = ellipse radii; speed = electron rad/s; color
    { a: 2.5, b: 1.05, tilt: [1.25, 0.0, 0.35], speed: 0.85, color: "#3B82F6", electrons: 2 },
    { a: 2.5, b: 1.05, tilt: [1.25, 0.0, 0.35 + Math.PI / 3], speed: -0.7, color: "#06B6D4", electrons: 2 },
    { a: 2.5, b: 1.05, tilt: [1.25, 0.0, 0.35 - Math.PI / 3], speed: 0.95, color: "#8B5CF6", electrons: 1 },
    { a: 2.9, b: 2.55, tilt: [0.25, 0.35, 0.0], speed: -0.45, color: "#38BDF8", electrons: 1 },
  ],
  orbitTube: 0.026, // ring thickness
  streakSpeed: 0.18, // speed of the light streaks running along rings
  electron: { size: 0.085, trailLength: 26, trailSpacing: 0.045 }, // radians between trail samples
  cursorBoost: 1.6, // max extra electron speed when cursor is over the atom
  mouseTilt: 0.45, // how much the atom turns toward the cursor (radians)
  quantum: { count: 420, inner: 1.6, outer: 4.6, size: 7 },
  waves: { count: 3, duration: 1.6, maxRadius: 4.2 },
  bloom: { intensity: 0.55, threshold: 0.82 },
};

const MOBILE = {
  scale: 0.55,
  quantum: 160,
  nucleons: 10,
};

/** Overall visibility of the atom for the current scroll position (see Rig). */
function presence(a: typeof atomState): number {
  return (
    MathUtils.lerp(1, ATOM.storyOpacity, MathUtils.smoothstep(a.story, 0, 0.6)) * a.fade * dim.current // eased copy of a.sectionDim (Highlights)
  );
}

/** Smoothed section dim (Highlights) shared by every part of the atom. */
const dim = { current: 1 };

// Soft pastel nucleon tints (light theme → keep them luminous, not dark).
const NUCLEON_COLORS = ["#BFDBFE", "#A5F3FC", "#DDD6FE", "#C7D2FE", "#BAE6FD", "#E9D5FF"];

/* ═══════════════════════════════════════════════════════════════════════════
 * Nucleus — instanced glass-like nucleons (one draw call)
 * ═══════════════════════════════════════════════════════════════════════════ */
function Nucleus({ mobile }: { mobile: boolean }) {
  const ref = useRef<InstancedMesh>(null);
  const count = mobile ? MOBILE.nucleons : ATOM.nucleus.count;

  // Base positions inside a tight sphere, with an alternating "proton/neutron" colour.
  const { base, colors } = useMemo(() => {
    const rand = seededRandom(11);
    const base: Vector3[] = [];
    const colors: Color[] = [];
    for (let i = 0; i < count; i++) {
      // Golden-spiral on a sphere + slight radial jitter → natural cluster.
      const t = (i + 0.5) / count;
      const phi = Math.acos(1 - 2 * t);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = ATOM.nucleus.spread * (0.55 + 0.45 * rand());
      base.push(
        new Vector3(
          Math.sin(phi) * Math.cos(theta) * r,
          Math.sin(phi) * Math.sin(theta) * r,
          Math.cos(phi) * r,
        ),
      );
      colors.push(new Color(NUCLEON_COLORS[i % NUCLEON_COLORS.length]));
    }
    return { base, colors };
  }, [count]);

  const dummy = useMemo(() => new Object3D(), []);

  useEffect(() => {
    if (ref.current) colors.forEach((c, i) => ref.current!.setColorAt(i, c));
  }, [colors]);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    // story 0.5 → 0.75 split apart, 0.75 → 1.0 recombine.
    const s = atomState.story;
    const split =
      s < 0.5 ? 0 : s < 0.75 ? MathUtils.smoothstep(s, 0.5, 0.75) : 1 - MathUtils.smoothstep(s, 0.75, 1);
    const breathe = 1 + Math.sin(t * ATOM.nucleus.pulseSpeed) * ATOM.nucleus.pulseAmount;

    base.forEach((p, i) => {
      // Lobe assignment: left half / right half along x.
      const side = p.x >= 0 ? 1 : -1;
      dummy.position.copy(p).multiplyScalar(breathe);
      dummy.position.x += side * split * ATOM.nucleus.splitDistance;
      // Individual wobble.
      dummy.position.y += Math.sin(t * 1.7 + i) * 0.015;
      dummy.scale.setScalar(
        Math.max(presence(atomState), 0.35 * atomState.fade * dim.current) *
          (1 + Math.sin(t * 2 + i * 1.3) * 0.03),
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.rotation.y = t * 0.25;
    mesh.rotation.x = Math.sin(t * 0.3) * 0.2;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[ATOM.nucleus.radius, 40, 40]} />
      {/* Pearly iridescent look — cheap compared to transmission. */}
      <meshPhysicalMaterial
        roughness={0.12}
        emissive="#FFFFFF"
        emissiveIntensity={0.12}
        metalness={0.0}
        clearcoat={1}
        clearcoatRoughness={0.05}
        iridescence={1}
        iridescenceIOR={1.35}
        reflectivity={1}
        envMapIntensity={0.9}
      />
    </instancedMesh>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Energy-field halo (custom fresnel/plasma shader on a sphere)
 * ═══════════════════════════════════════════════════════════════════════════ */
function Halo() {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uOpacity: { value: ATOM.halo.opacity },
      uColorA: { value: new Color("#3B82F6") },
      uColorB: { value: new Color("#06B6D4") },
      uColorC: { value: new Color("#8B5CF6") },
    }),
    [],
  );
  const pulse = useRef({ seen: 0, energy: 0 });

  useFrame((_, delta) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime.value += delta;
    // React to new pulses.
    if (atomState.pulses !== pulse.current.seen) {
      pulse.current.seen = atomState.pulses;
      pulse.current.energy = 1;
    }
    pulse.current.energy = MathUtils.damp(pulse.current.energy, 0, 2.5, delta);
    u.uPulse.value = pulse.current.energy;
    u.uOpacity.value = ATOM.halo.opacity * presence(atomState);
  });

  return (
    <mesh>
      <sphereGeometry args={[ATOM.halo.radius, 64, 64]} />
      <shaderMaterial
        ref={mat}
        vertexShader={haloVertex}
        fragmentShader={haloFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={DoubleSide}
      />
    </mesh>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Orbit ring (tube along ellipse) + electrons + comet trails
 * ═══════════════════════════════════════════════════════════════════════════ */
interface OrbitProps {
  index: number;
  mobile: boolean;
}

/** Point on a tilted ellipse at angle θ. */
function ellipsePoint(theta: number, a: number, b: number, rot: Euler, out: Vector3) {
  out.set(Math.cos(theta) * a, Math.sin(theta) * b, 0);
  return out.applyEuler(rot);
}

function Orbit({ index, mobile }: OrbitProps) {
  const cfg = ATOM.orbits[index];
  const ringMat = useRef<ShaderMaterial>(null);
  const trailMat = useRef<ShaderMaterial>(null);
  const electrons = useRef<Group>(null);
  const group = useRef<Group>(null);
  const rot = useMemo(() => new Euler(...(cfg.tilt as [number, number, number])), [cfg.tilt]);

  // Tube geometry built from an ellipse curve.
  const tube = useMemo(() => {
    const pts: Vector3[] = [];
    for (let i = 0; i <= 160; i++)
      pts.push(ellipsePoint((i / 160) * Math.PI * 2, cfg.a, cfg.b, new Euler(), new Vector3()));
    const curve = new CatmullRomCurve3(pts, true);
    return new TubeGeometry(curve, 256, ATOM.orbitTube, 8, true);
  }, [cfg.a, cfg.b]);

  const ringUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uStreakSpeed: { value: ATOM.streakSpeed * (cfg.speed < 0 ? -1 : 1) },
      uColorA: { value: new Color(cfg.color) },
      uColorB: { value: new Color("#A5B4FC") },
    }),
    [cfg.color, cfg.speed],
  );

  /* ── Comet trail buffers: trailLength samples per electron ── */
  const trailLen = mobile ? Math.floor(ATOM.electron.trailLength / 2) : ATOM.electron.trailLength;
  const trail = useMemo(() => {
    const n = trailLen * cfg.electrons;
    const positions = new Float32Array(n * 3);
    const fade = new Float32Array(n);
    const colors = new Float32Array(n * 3);
    const c = new Color(cfg.color);
    for (let e = 0; e < cfg.electrons; e++) {
      for (let k = 0; k < trailLen; k++) {
        const i = e * trailLen + k;
        fade[i] = 1 - k / trailLen;
        colors.set([c.r, c.g, c.b], i * 3);
      }
    }
    return { positions, fade, colors };
  }, [trailLen, cfg.electrons, cfg.color]);

  const trailUniforms = useMemo(() => ({ uSize: { value: 16 }, uPixelRatio: { value: 1 } }), []);

  const phases = useMemo(
    () => Array.from({ length: cfg.electrons }, (_, i) => (i / cfg.electrons) * Math.PI * 2),
    [cfg.electrons],
  );
  const angle = useRef(0);
  const tmp = useMemo(() => new Vector3(), []);
  const cursorBoost = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    /* Cursor proximity: pointer is -1..1; closer to the atom (right side) → faster. */
    const px = state.pointer.x;
    const py = state.pointer.y;
    const dist = Math.hypot(px - 0.45, py);
    const targetBoost = MathUtils.clamp(1 - dist / 0.9, 0, 1) * ATOM.cursorBoost;
    cursorBoost.current = MathUtils.damp(cursorBoost.current, targetBoost, 3, delta);

    // Electron angular progress (accumulated so speed changes are smooth).
    angle.current += delta * cfg.speed * (1 + cursorBoost.current);

    // Scroll storytelling: orbits expand.
    const expand = 1 + MathUtils.smoothstep(atomState.story, 0, 0.5) * 0.55;
    if (group.current) group.current.scale.setScalar(expand);

    /* Ring streaks */
    if (ringMat.current) {
      ringMat.current.uniforms.uTime.value = t;
      ringMat.current.uniforms.uOpacity.value = presence(atomState);
    }

    /* Electrons + trails */
    const g = electrons.current;
    for (let e = 0; e < cfg.electrons; e++) {
      const theta = angle.current + phases[e];
      if (g?.children[e]) {
        ellipsePoint(theta, cfg.a, cfg.b, rot, tmp);
        g.children[e].position.copy(tmp);
      }
      for (let k = 0; k < trailLen; k++) {
        const i = e * trailLen + k;
        const th = theta - Math.sign(cfg.speed || 1) * k * ATOM.electron.trailSpacing;
        ellipsePoint(th, cfg.a, cfg.b, rot, tmp);
        trail.positions.set([tmp.x, tmp.y, tmp.z], i * 3);
      }
    }
    if (trailMat.current) {
      trailMat.current.uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2);
      trailMat.current.opacity = presence(atomState);
    }
  });

  return (
    <group ref={group}>
      {/* Luminous ring */}
      <mesh geometry={tube} rotation={rot}>
        <shaderMaterial
          ref={ringMat}
          vertexShader={ringVertex}
          fragmentShader={ringFragment}
          uniforms={ringUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Electrons */}
      <group ref={electrons}>
        {phases.map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[ATOM.electron.size, 24, 24]} />
            {/* Bright core + soft glow halo (child sprite-like sphere) */}
            <meshBasicMaterial color={new Color(cfg.color)} toneMapped={false} />
            <mesh scale={2.4}>
              <sphereGeometry args={[ATOM.electron.size, 16, 16]} />
              <meshBasicMaterial
                color={new Color(cfg.color)}
                transparent
                opacity={0.22}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </mesh>
        ))}
      </group>

      {/* Comet trails */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[trail.positions, 3]} />
          <bufferAttribute attach="attributes-aFade" args={[trail.fade, 1]} />
          <bufferAttribute attach="attributes-aColor" args={[trail.colors, 3]} />
        </bufferGeometry>
        <shaderMaterial
          ref={trailMat}
          vertexShader={trailVertex}
          fragmentShader={trailFragment}
          uniforms={trailUniforms}
          transparent
          depthWrite={false}
        />
      </points>
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Quantum dust — drifting sparks
 * ═══════════════════════════════════════════════════════════════════════════ */
function QuantumDust({ mobile }: { mobile: boolean }) {
  const mat = useRef<ShaderMaterial>(null);
  const count = mobile ? MOBILE.quantum : ATOM.quantum.count;
  const { gl } = useThree();

  const { positions, colors, seeds } = useMemo(() => {
    const rand = seededRandom(5);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const c = new Color();
    for (let i = 0; i < count; i++) {
      const r = ATOM.quantum.inner + rand() * (ATOM.quantum.outer - ATOM.quantum.inner);
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions.set(
        [r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi)],
        i * 3,
      );
      c.set(PASTELS[Math.floor(rand() * PASTELS.length)]);
      colors.set([c.r, c.g, c.b], i * 3);
      seeds[i] = rand();
    }
    return { positions, colors, seeds };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uSize: { value: ATOM.quantum.size },
    }),
    [gl],
  );

  useFrame((_, delta) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value += delta;
    mat.current.opacity = presence(atomState) * (0.7 + 0.5 * atomState.story);
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        vertexShader={quantumVertex}
        fragmentShader={quantumFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Pulse waves — expanding rings fired on hover / click
 * ═══════════════════════════════════════════════════════════════════════════ */
function PulseWaves() {
  const mats = useRef<(ShaderMaterial | null)[]>([]);
  const meshes = useRef<(Mesh | null)[]>([]);
  // Each wave: start time offset → progress
  const progress = useRef<number[]>(new Array<number>(ATOM.waves.count).fill(1));
  const seen = useRef(0);
  const next = useRef(0);

  useFrame((state, delta) => {
    if (atomState.pulses !== seen.current) {
      seen.current = atomState.pulses;
      progress.current[next.current] = 0;
      next.current = (next.current + 1) % ATOM.waves.count;
    }
    progress.current.forEach((p, i) => {
      const np = Math.min(1, p + delta / ATOM.waves.duration);
      progress.current[i] = np;
      const m = meshes.current[i];
      const mat = mats.current[i];
      if (m && mat) {
        const r = 0.4 + np * ATOM.waves.maxRadius;
        m.scale.setScalar(r);
        mat.uniforms.uProgress.value = 0.92; // ring drawn near the plane edge; scaled by mesh
        m.visible = np < 1;
        m.quaternion.copy(state.camera.quaternion); // face the camera
      }
    });
  });

  return (
    <>
      {Array.from({ length: ATOM.waves.count }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            meshes.current[i] = m;
          }}
          visible={false}
        >
          <planeGeometry args={[2, 2]} />
          <shaderMaterial
            ref={(m) => {
              mats.current[i] = m;
            }}
            vertexShader={waveVertex}
            fragmentShader={waveFragment}
            uniforms={{
              uProgress: { value: 0.9 },
              uColorA: { value: new Color("#3B82F6") },
              uColorB: { value: new Color("#8B5CF6") },
            }}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
      ))}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Rig — placement, mouse parallax, scroll-driven transforms
 * ═══════════════════════════════════════════════════════════════════════════ */
function Rig({ children, mobile }: { children: React.ReactNode; mobile: boolean }) {
  const group = useRef<Group>(null);
  const { viewport } = useThree();
  const wide = viewport.width > 7;
  const spin = useRef(0);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    // Presence: 1 in the hero → ATOM.storyOpacity while the story plays → 0 at Projects.
    // Ease the Highlights dim so the atom fades out / back in smoothly.
    dim.current = MathUtils.damp(dim.current, atomState.sectionDim, 3, delta);
    const vis =
      MathUtils.lerp(1, ATOM.storyOpacity, MathUtils.smoothstep(atomState.story, 0, 0.6)) *
      atomState.fade *
      dim.current;
    // Slow idle spin + mouse parallax.
    spin.current += delta * 0.08;
    g.rotation.y = MathUtils.damp(g.rotation.y, spin.current + state.pointer.x * ATOM.mouseTilt, 2.5, delta);
    g.rotation.x = MathUtils.damp(g.rotation.x, -state.pointer.y * ATOM.mouseTilt * 0.6, 2.5, delta);

    // Placement: right side on desktop, upper area on phones.
    const baseX = wide ? viewport.width * ATOM.offsetX : 0;
    const baseY = wide ? 0 : viewport.height * 0.25;
    /* Scroll story (fixed canvas):
     *  hero  0→1 : drifts upward slightly as the hero leaves
     *  story 0→1 : glides from the right side across to the LEFT side of the page
     *              (behind/around the summary, skills & experience content)      */
    const hero = atomState.hero;
    const story = atomState.story;
    // Stay on the right-hand side for the whole story (headings live on the left).
    const x = baseX + state.pointer.x * 0.1;
    const y = baseY + hero * 0.6;
    g.position.x = MathUtils.damp(g.position.x, x, 3, delta);
    g.position.y = MathUtils.damp(g.position.y, y, 3, delta);

    const base = mobile || !wide ? MOBILE.scale : ATOM.scale;
    const s = base * (1 - hero * 0.1) * (1 - 0.15 * story) * vis;
    g.scale.setScalar(MathUtils.damp(g.scale.x, Math.max(s, 0.0001), 4, delta));
    g.visible = vis > 0.02;
  });

  return <group ref={group}>{children}</group>;
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Invisible interaction surface — hover/click fires pulse waves
 * ═══════════════════════════════════════════════════════════════════════════ */
function InteractionSurface() {
  const hoverTimer = useRef(0);
  return (
    <mesh
      onPointerOver={() => {
        const now = performance.now();
        if (now - hoverTimer.current > 900) {
          atomState.pulses++;
          hoverTimer.current = now;
        }
      }}
      onClick={() => {
        atomState.pulses++;
      }}
    >
      <sphereGeometry args={[3.2, 16, 16]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Canvas root
 * ═══════════════════════════════════════════════════════════════════════════ */
export interface AtomSceneProps {
  mobile?: boolean;
  active?: boolean;
}

export default function AtomScene({ mobile = false, active = true }: AtomSceneProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, mobile ? 1.5 : 2]}
      camera={{ position: [0, 0, 8], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
    >
      {/* Studio lighting from light panels (no HDR download). */}
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 6, 5]} intensity={1.6} color="#ffffff" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -6]} scale={[12, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2.5} position={[-6, 0, 2]} scale={[3, 8, 1]} color="#93C5FD" />
        <Lightformer form="rect" intensity={2.5} position={[6, 0, 2]} scale={[3, 8, 1]} color="#C4B5FD" />
        <Lightformer form="ring" intensity={2} position={[0, -3, 4]} scale={4} color="#67E8F9" />
      </Environment>

      <Rig mobile={mobile}>
        <Halo />
        <Nucleus mobile={mobile} />
        {ATOM.orbits.map((_, i) => (
          <Orbit key={i} index={i} mobile={mobile} />
        ))}
        <QuantumDust mobile={mobile} />
        <PulseWaves />
        <InteractionSurface />
      </Rig>

      {/* Soft bloom tuned for a light background: only bright highlights glow. */}
      {!mobile && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            intensity={ATOM.bloom.intensity}
            luminanceThreshold={ATOM.bloom.threshold}
            luminanceSmoothing={0.2}
          />
        </EffectComposer>
      )}
    </Canvas>
  );
}
