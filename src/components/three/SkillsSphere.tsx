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
import { CanvasTexture, type Group, type Sprite, SRGBColorSpace, Vector3 } from "three";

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
 * Glowing core (wireframe icosahedron + inner pearl + dotted shell)
 * ───────────────────────────────────────────────────────────────────────── */

function Core() {
  const group = useRef<Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y -= delta * 0.15; // counter-spin
  });
  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1.35, 1]} />
        <meshBasicMaterial color="#3B82F6" wireframe transparent opacity={0.22} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.55, 48, 48]} />
        <meshPhysicalMaterial
          color="#E0F2FE"
          emissive="#38BDF8"
          emissiveIntensity={0.6}
          roughness={0.15}
          iridescence={1}
          clearcoat={1}
        />
      </mesh>
      <points>
        <sphereGeometry args={[RADIUS * 0.92, 36, 24]} />
        <pointsMaterial color="#8B5CF6" size={0.025} transparent opacity={0.35} depthWrite={false} />
      </points>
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
