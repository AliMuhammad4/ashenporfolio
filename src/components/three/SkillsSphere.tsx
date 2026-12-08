"use client";
/**
 * SkillsSphere.tsx
 * Interactive 3D "tech globe": skill labels distributed evenly on a sphere
 * (Fibonacci lattice) around a glowing wireframe core.
 *
 *  - Drag to rotate (OrbitControls, zoom/pan disabled). Auto-rotates when idle.
 *  - Hover a label → it scales up and turns into a gradient pill; the matching
 *    skill chips in the HTML list highlight too (shared `active` state).
 *  - Labels on the far side fade out for depth.
 *  - Labels are drawn on 2D canvases → crisp textures with no font downloads.
 *  - On touch devices dragging is disabled so the page can still scroll.
 */

import { OrbitControls } from "@react-three/drei";
import { Canvas, type ThreeEvent, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  Color,
  CanvasTexture,
  type Group,
  InstancedMesh,
  Object3D,
  type Sprite,
  SRGBColorSpace,
  Vector3,
} from "three";
import { useEffect } from "react";

/** Props for the skills sphere. */
export interface SkillsSphereProps {
  /** Short labels to place on the sphere. */
  skills: string[];
  /** Currently highlighted label (controlled from the parent). */
  active: string | null;
  /** Called when the pointer enters / leaves a label. */
  onActiveChange: (label: string | null) => void;
  mobile?: boolean;
  /** When false the render loop is paused (off-screen). */
  running?: boolean;
}

const RADIUS = 2.35; // ← sphere radius (world units)

/* ────────────────────────────────────────────────────────────────────────────
 * Label textures (2D canvas → THREE.CanvasTexture)
 * ───────────────────────────────────────────────────────────────────────── */

/** Draws a rounded pill with text. `highlight` = gradient fill + white text. */
function makeLabelTexture(text: string, highlight: boolean): { tex: CanvasTexture; aspect: number } {
  const scale = 2; // texture supersampling for crispness
  const fontSize = 30 * scale;
  const padX = 22 * scale;
  const h = 58 * scale;
  const ctx0 = document.createElement("canvas").getContext("2d")!;
  ctx0.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
  const w = Math.ceil(ctx0.measureText(text).width + padX * 2);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const r = h / 2;

  // Pill shape
  ctx.beginPath();
  ctx.roundRect(2, 2, w - 4, h - 4, r);
  if (highlight) {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#3B82F6");
    g.addColorStop(0.5, "#06B6D4");
    g.addColorStop(1, "#8B5CF6");
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.92)";
  }
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = highlight ? "rgba(255,255,255,0.9)" : "rgba(59,130,246,0.35)";
  ctx.stroke();

  // Text
  ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = highlight ? "#FFFFFF" : "#0F172A";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h / 2 + 2);

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, aspect: w / h };
}

/* ────────────────────────────────────────────────────────────────────────────
 * One label sprite
 * ───────────────────────────────────────────────────────────────────────── */

interface LabelProps {
  text: string;
  position: Vector3;
  active: boolean;
  onHover: (label: string | null) => void;
}

function Label({ text, position, active, onHover }: LabelProps) {
  const sprite = useRef<Sprite>(null);
  const normal = useMemo(() => makeLabelTexture(text, false), [text]);
  const hot = useMemo(() => makeLabelTexture(text, true), [text]);
  const world = useMemo(() => new Vector3(), []);
  const camDir = useMemo(() => new Vector3(), []);
  const baseH = 0.34; // ← label height in world units

  useFrame((state, delta) => {
    const s = sprite.current;
    if (!s) return;
    // Depth fade: labels on the far side (relative to the orbiting camera) become translucent.
    s.getWorldPosition(world).normalize();
    const facing = (world.dot(camDir.copy(state.camera.position).normalize()) + 1) / 2; // 0 back → 1 front
    s.material.opacity = active ? 1 : 0.18 + facing * 0.82;
    // Smooth scale-up on hover.
    const target = active ? 1.45 : 1;
    const k = 1 - Math.exp(-10 * delta);
    const cur = s.scale.y / baseH;
    const next = cur + (target - cur) * k;
    s.scale.set(baseH * (active ? hot : normal).aspect * next, baseH * next, 1);
  });

  return (
    <sprite
      ref={sprite}
      position={position}
      scale={[baseH * normal.aspect, baseH, 1]}
      renderOrder={active ? 10 : 1}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(text);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = "";
      }}
    >
      {/* toneMapped=false keeps the white pills pure white instead of ACES-greyed */}
      <spriteMaterial map={active ? hot.tex : normal.tex} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Core: mini ATOM — instanced nucleon cluster, energy glow, three tilted electron orbits
 * ───────────────────────────────────────────────────────────────────────── */

function Core() {
  const group = useRef<Group>(null);
  const ring1 = useRef<Group>(null);
  const ring2 = useRef<Group>(null);
  const ring3 = useRef<Group>(null);
  const nucleons = useRef<InstancedMesh>(null);

  // Small cluster of nucleons (instanced → one draw call).
  const cluster = useMemo(() => {
    const pts: [Vector3, string][] = [];
    const colors = ["#3B82F6", "#06B6D4", "#8B5CF6", "#0EA5E9"];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const r = i === 0 ? 0 : 0.3;
      pts.push([new Vector3(Math.cos(a) * r, Math.sin(a) * r, ((i % 3) - 1) * 0.12), colors[i % 4]]);
    }
    return pts;
  }, []);
  const dummy = useMemo(() => new Object3D(), []);

  useEffect(() => {
    cluster.forEach(([, c], i) => nucleons.current?.setColorAt(i, new Color(c)));
    if (nucleons.current?.instanceColor) nucleons.current.instanceColor.needsUpdate = true;
  }, [cluster]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (group.current) group.current.rotation.y -= delta * 0.1;
    // Each orbit ring precesses at its own speed.
    if (ring1.current) ring1.current.rotation.z += delta * 0.25;
    if (ring2.current) ring2.current.rotation.z -= delta * 0.18;
    if (ring3.current) ring3.current.rotation.x += delta * 0.2;
    const mesh = nucleons.current;
    if (mesh) {
      cluster.forEach(([p], i) => {
        dummy.position.copy(p);
        dummy.scale.setScalar(1 + Math.sin(t * 1.6 + i) * 0.05);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  const ring = (ref: React.RefObject<Group | null>, rot: [number, number, number], color: string) => (
    <group ref={ref} rotation={rot}>
      <mesh scale={[1, 0.38, 1]}>
        <torusGeometry args={[1.75, 0.012, 8, 160]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} toneMapped={false} />
      </mesh>
      {/* electron on the ring */}
      <mesh position={[1.75, 0, 0]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );

  return (
    <group ref={group}>
      {/* Nucleus cluster */}
      <instancedMesh ref={nucleons} args={[undefined, undefined, cluster.length]}>
        <sphereGeometry args={[0.24, 32, 32]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.15} clearcoat={1} iridescence={1} />
      </instancedMesh>
      {/* Energy glow around the nucleus */}
      <mesh>
        <sphereGeometry args={[0.85, 32, 32]} />
        <meshBasicMaterial color="#A5B4FC" transparent opacity={0.12} depthWrite={false} />
      </mesh>
      {/* Three tilted electron orbits */}
      {ring(ring1, [1.1, 0, 0.3], "#3B82F6")}
      {ring(ring2, [1.1, 0, 0.3 + Math.PI / 3], "#06B6D4")}
      {ring(ring3, [0.4, 0.6, 0], "#8B5CF6")}
    </group>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Scene root
 * ───────────────────────────────────────────────────────────────────────── */

/** Fibonacci-sphere positions: evenly spreads n points over a sphere. */
function fibonacciSphere(n: number, r: number): Vector3[] {
  const pts: Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const theta = golden * i;
    pts.push(new Vector3(Math.cos(theta) * rad * r, y * r, Math.sin(theta) * rad * r));
  }
  return pts;
}

/** The interactive skills globe canvas. */
export default function SkillsSphere({
  skills,
  active,
  onActiveChange,
  mobile = false,
  running = true,
}: SkillsSphereProps) {
  const positions = useMemo(() => fibonacciSphere(skills.length, RADIUS), [skills.length]);

  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 7.2], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: mobile ? "pan-y" : "none" }}
      aria-label="Interactive 3D sphere of skills. Drag to rotate."
    >
      <ambientLight intensity={1.1} />
      <pointLight position={[4, 4, 6]} intensity={30} color="#ffffff" />
      <pointLight position={[-4, -2, 2]} intensity={12} color="#A78BFA" />

      <Core />
      {skills.map((s, i) => (
        <Label key={s} text={s} position={positions[i]} active={active === s} onHover={onActiveChange} />
      ))}

      {/* Drag to rotate. autoRotate pauses while a label is hovered. */}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableRotate={!mobile}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.6}
        autoRotate={!active}
        autoRotateSpeed={1.1} // ← idle spin speed
      />
    </Canvas>
  );
}
