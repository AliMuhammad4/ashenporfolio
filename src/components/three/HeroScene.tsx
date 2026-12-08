"use client";
/**
 * HeroScene.tsx
 * The hero's 3D centrepiece:
 *   1. GlassKnot      – an iridescent glass torus-knot (drei MeshTransmissionMaterial)
 *                       that refracts everything behind it with chromatic aberration.
 *   2. Satellites     – small iridescent pearls orbiting the knot.
 *   3. ParticleField  – a shell of soft pastel particles that twinkle and drift.
 *   4. Rig            – mouse parallax (scene tilts towards the cursor) and a
 *                       scroll "morph": as you scroll past the hero the knot
 *                       shrinks, lifts, spins faster and distorts more.
 *   5. Bloom          – a light, high-threshold bloom so only highlights glow
 *                       (keeps the scene bright and airy, never murky).
 *
 * Lighting comes from an in-scene <Environment> built from Lightformers, so no
 * HDR file is downloaded. Mobile gets fewer particles and cheaper glass.
 */

import { Environment, Float, Lightformer, MeshTransmissionMaterial } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useMemo, useRef } from "react";
import { Color, type Group, type Mesh, MathUtils, type ShaderMaterial } from "three";
import { PASTELS } from "./palette";
import { seededRandom } from "./random";
import { particleFragment, particleVertex } from "./shaders/particles";

/** Props shared by the scene and its pieces. */
export interface HeroSceneProps {
  /** Lighter settings for phones / touch devices. */
  mobile?: boolean;
  /** When false the render loop is paused (hero scrolled out of view). */
  active?: boolean;
}

/** Hero scroll progress 0 → 1 over the first viewport height. */
function heroProgress(): number {
  if (typeof window === "undefined") return 0;
  return MathUtils.clamp(window.scrollY / window.innerHeight, 0, 1);
}

/* ────────────────────────────────────────────────────────────────────────────
 * 1. Iridescent glass torus-knot
 * ───────────────────────────────────────────────────────────────────────── */

/** Subset of MeshTransmissionMaterial uniforms we animate on scroll. */
interface TransmissionLike {
  distortion: number;
  chromaticAberration: number;
}

function GlassKnot({ mobile }: { mobile: boolean }) {
  const mesh = useRef<Mesh>(null);
  const material = useRef<TransmissionLike>(null);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const p = heroProgress();
    // Base spin + extra spin while scrolling (the "morph").
    mesh.current.rotation.x += delta * (0.12 + p * 0.8);
    mesh.current.rotation.y += delta * (0.18 + p * 0.8);
    // Shrink + lift as the hero scrolls away.
    const s = MathUtils.lerp(1, 0.62, p);
    mesh.current.scale.setScalar(MathUtils.damp(mesh.current.scale.x, s, 6, delta));
    // More liquid distortion + colour split on scroll.
    if (material.current) {
      material.current.distortion = 0.25 + p * 1.2;
      material.current.chromaticAberration = 0.06 + p * 0.5;
    }
  });

  return (
    <mesh ref={mesh}>
      {/* args: radius, tube, tubularSegments, radialSegments, p, q — try p/q = 3/5 for a different knot */}
      <torusKnotGeometry args={[1, 0.34, mobile ? 128 : 220, mobile ? 24 : 40, 2, 3]} />
      <MeshTransmissionMaterial
        ref={material as never}
        backside // render inner faces too (brighter, more glassy; ~2x cost)
        samples={mobile ? 4 : 8} // refraction samples
        resolution={mobile ? 256 : 768} // transmission buffer size
        transmission={1}
        thickness={0.9}
        roughness={0.04}
        ior={1.45}
        chromaticAberration={0.06}
        anisotropicBlur={0.2}
        distortion={0.25}
        distortionScale={0.45}
        temporalDistortion={0.12}
        iridescence={1}
        iridescenceIOR={1.3}
        clearcoat={1}
        attenuationDistance={2.2}
        attenuationColor="#E0E7FF"
        color="#FFFFFF"
        background={new Color("#EEF4FF")} // what the glass "sees" behind it
      />
    </mesh>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * 2. Orbiting iridescent pearls
 * ───────────────────────────────────────────────────────────────────────── */

function Satellites() {
  const group = useRef<Group>(null);
  // [radius, size, colour, speed, tilt]
  const pearls: [number, number, string, number, number][] = [
    [2.1, 0.13, "#22D3EE", 0.6, 0.3],
    [2.5, 0.09, "#A78BFA", -0.45, -0.5],
    [1.8, 0.07, "#60A5FA", 0.8, 1.1],
  ];
  useFrame(({ clock }) => {
    group.current?.children.forEach((child, i) => {
      const [r, , , speed, tilt] = pearls[i];
      const t = clock.elapsedTime * speed + i * 2.1;
      child.position.set(Math.cos(t) * r, Math.sin(t) * r * Math.sin(tilt), Math.sin(t) * r * Math.cos(tilt));
    });
  });
  return (
    <group ref={group}>
      {pearls.map(([, size, color], i) => (
        <mesh key={i}>
          <sphereGeometry args={[size, 32, 32]} />
          <meshPhysicalMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.6}
            roughness={0.1}
            metalness={0.1}
            iridescence={1}
            clearcoat={1}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * 3. Pastel particle field
 * ───────────────────────────────────────────────────────────────────────── */

function ParticleField({ count }: { count: number }) {
  const points = useRef<ShaderMaterial>(null);
  const { gl } = useThree();

  // Build positions (spherical shell 3.5–9 units), colours and random seeds once.
  const { positions, colors, seeds } = useMemo(() => {
    const rand = seededRandom(7); // ← change seed for a different layout
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const c = new Color();
    for (let i = 0; i < count; i++) {
      const r = 3.5 + rand() * 5.5;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions.set(
        [
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta) * 0.7,
          r * Math.cos(phi) - 2,
        ],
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
      uSize: { value: 9 }, // ← particle size
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
    }),
    [gl],
  );

  // Mutate the live material's uniforms (R3F may clone the object passed as a prop).
  useFrame((_, delta) => {
    if (points.current) points.current.uniforms.uTime.value += delta;
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={points}
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * 4. Rig: mouse parallax + layout + scroll lift
 * ───────────────────────────────────────────────────────────────────────── */

function Rig({ children }: { children: React.ReactNode }) {
  const group = useRef<Group>(null);
  const { viewport } = useThree();
  const wide = viewport.width > 7; // desktop-ish aspect → put the knot on the right

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const p = heroProgress();
    // Parallax: tilt towards the pointer (strength = 0.25 rad), damped for smoothness.
    g.rotation.y = MathUtils.damp(g.rotation.y, state.pointer.x * 0.25, 3, delta);
    g.rotation.x = MathUtils.damp(g.rotation.x, -state.pointer.y * 0.18, 3, delta);
    // Layout + scroll lift.
    const baseX = wide ? viewport.width * 0.22 : 0;
    const baseY = wide ? 0 : viewport.height * 0.25; // phones: knot sits in the top third, above the text
    g.position.x = MathUtils.damp(g.position.x, baseX + state.pointer.x * 0.15, 3, delta);
    g.position.y = MathUtils.damp(g.position.y, baseY + p * 1.6, 4, delta);
  });

  return (
    <group ref={group} scale={wide ? 0.88 : 0.4} /* ← overall knot size (desktop : phone) */>
      {children}
    </group>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Scene root
 * ───────────────────────────────────────────────────────────────────────── */

/** Full hero canvas. Transparent so the flowing background shows through. */
export default function HeroScene({ mobile = false, active = true }: HeroSceneProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, mobile ? 1.5 : 2]} // ← DPR cap
      camera={{ position: [0, 0, 7], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      eventSource={document.body}
      eventPrefix="client"
    >
      {/* Lighting: soft studio built from light panels (no HDR download). */}
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} color="#ffffff" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 4, -6]} scale={[12, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2.5} position={[-6, 0, 2]} scale={[3, 8, 1]} color="#93C5FD" />
        <Lightformer form="rect" intensity={2.5} position={[6, 0, 2]} scale={[3, 8, 1]} color="#C4B5FD" />
        <Lightformer form="ring" intensity={2} position={[0, -3, 4]} scale={4} color="#67E8F9" />
      </Environment>

      <ParticleField count={mobile ? 700 : 1800} />

      <Rig>
        {/* Float adds a gentle idle bob; tweak speed / floatIntensity. */}
        <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8}>
          <GlassKnot mobile={mobile} />
        </Float>
        <Satellites />
      </Rig>

      {/* Light bloom: high threshold so only bright glints glow. */}
      {!mobile && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.92} luminanceSmoothing={0.15} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
