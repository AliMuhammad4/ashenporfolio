"use client";
/**
 * FlowBackground.tsx
 * Fixed, full-viewport WebGL canvas behind the whole page that renders the
 * flowing pastel "light silk" shader (see shaders/flowBackground.ts).
 *
 * - Colours ease towards the palette of the section currently in view.
 * - Rendered at low DPR (it is soft and blurry by design) to stay cheap.
 * - Pauses while the tab is hidden (R3F does this automatically via rAF).
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { ShaderMaterial, Vector2 } from "three";
import { getActiveSection } from "@/lib/sectionStore";
import { SECTION_PALETTES, toColor } from "./palette";
import { flowFragment, flowVertex } from "./shaders/flowBackground";

/** The full-screen quad + shader material. */
function FlowPlane() {
  const material = useRef<ShaderMaterial>(null);
  const { size } = useThree();

  // Uniforms are created once; values are mutated every frame.
  const uniforms = useMemo(() => {
    const [a, b, c] = SECTION_PALETTES.top;
    return {
      uTime: { value: 0 },
      uSpeed: { value: 0.045 }, // ← flow speed
      uIntensity: { value: 0.45 }, // ← colour strength over white (keep < 0.7 for light look)
      uResolution: { value: new Vector2(1, 1) },
      uMouse: { value: new Vector2(0, 0) },
      uColorA: { value: toColor(a) },
      uColorB: { value: toColor(b) },
      uColorC: { value: toColor(c) },
    };
  }, []);

  // Pre-build THREE.Color targets for every section palette.
  const targets = useMemo(
    () => Object.fromEntries(Object.entries(SECTION_PALETTES).map(([k, v]) => [k, v.map(toColor)])),
    [],
  );

  useFrame((state, delta) => {
    // Mutate the live material's uniforms (R3F may clone the object passed as a prop).
    const u = material.current?.uniforms as typeof uniforms | undefined;
    if (!u) return;
    u.uTime.value += delta;
    u.uResolution.value.set(size.width, size.height);
    // Ease mouse influence (pointer is -1..1 in R3F).
    u.uMouse.value.lerp(state.pointer, 0.03);
    // Ease colours towards the active section's palette.
    const target = targets[getActiveSection()] ?? targets.top;
    const k = Math.min(1, delta * 1.5); // ← colour transition speed
    u.uColorA.value.lerp(target[0], k);
    u.uColorB.value.lerp(target[1], k);
    u.uColorC.value.lerp(target[2], k);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={flowVertex}
        fragmentShader={flowFragment}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

/** Fixed background canvas. Rendered behind all content (z-index -10). */
export default function FlowBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <Canvas
        dpr={[0.6, 1]} // ← low DPR on purpose: the shader is soft, this saves GPU
        gl={{ antialias: false, powerPreference: "low-power" }}
        camera={{ position: [0, 0, 1] }}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
      >
        <FlowPlane />
      </Canvas>
    </div>
  );
}
