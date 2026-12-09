"use client";
/**
 * LeadershipOrbit.tsx
 * Interactive visual for the "Built and led teams of 25+" highlight.
 *
 *   - Seven discipline nodes (PM, Frontend, Backend, QA, DevOps, Design,
 *     AI/ML) slowly orbit "25+" on a tilted ring. Nodes behind the ring's
 *     centre get smaller and softer (depth), nodes in front come forward.
 *   - Each node is linked to "25+" by a thin line; small light pulses travel
 *     INWARDS along the links (the team feeding into one delivery).
 *   - "25+" counts up when the card scrolls into view.
 *   - Hovering / focusing a node pauses the orbit, highlights it and shows a
 *     one-line note taken from the resume. Slight cursor parallax on the stage.
 *   - Plain icon + text labels (no pills). Reduced motion: static layout.
 *
 * The animation runs on requestAnimationFrame only while the card is on
 * screen and writes styles directly (no React re-render per frame).
 */

import { useEffect, useRef, useState } from "react";
import Counter from "@/components/ui/Counter";

interface Discipline {
  label: string;
  icon: keyof typeof ICONS;
  /** One-line note from the resume. */
  note: string;
}

const DISCIPLINES: Discipline[] = [
  {
    label: "PM",
    icon: "kanban",
    note: "Sprint planning, backlog grooming, estimation and on-time delivery.",
  },
  {
    label: "Frontend",
    icon: "code",
    note: "Frontend coding standards, component structures and best practices.",
  },
  {
    label: "Backend",
    icon: "server",
    note: "Microservices communication, authentication and role-based access control.",
  },
  {
    label: "QA",
    icon: "check",
    note: "QA specialists in the team; code reviews and automated QA workflows.",
  },
  {
    label: "DevOps",
    icon: "cloud",
    note: "CI/CD with GitHub Actions: automated testing, deployment and rollback.",
  },
  {
    label: "Design",
    icon: "pen",
    note: "Designers in the team; best practices for UI/UX and accessibility.",
  },
  { label: "AI/ML", icon: "spark", note: "AI/ML engineers on conversational AI with AI-to-human handoff." },
];

const ICONS = {
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5",
  server: "M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01",
  spark: "M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z",
  check: "M5 12l4 4 10-10",
  pen: "M4 20l4-1 11-11-3-3L5 16z",
  cloud: "M7 18a4 4 0 010-8 5 5 0 019.6-1.5A3.5 3.5 0 0117 18z",
  kanban: "M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z",
};

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Orbit radii as a fraction of the stage size; tilt = ry / rx. */
const RX = 0.4;
const RY = 0.3;
/** Half-axes (px) of the clear zone around "25+" where links stop. */
const CLEAR_X = 185;
const CLEAR_Y = 118;
/** Seconds per revolution. */
const PERIOD = 70;
/** Phones: the "25+" + caption block occupies this box around the stage centre (px). */
const CENTRE_HALF_W = 50;
const CENTRE_TOP = 60; // above centre
const CENTRE_BOTTOM = 54; // below centre

export default function LeadershipOrbit() {
  const stage = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const lines = useRef<(SVGLineElement | null)[]>([]);
  const pulses = useRef<(SVGCircleElement | null)[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const activeRef = useRef<number | null>(null);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = false;
    let angle = -Math.PI / 2; // PM starts at the top
    let speed = 1; // eased to 0 while a node is hovered
    let last = performance.now();
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const layout = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const cx = w / 2;
      const cy = h / 2;
      const target = activeRef.current === null ? 1 : 0;
      speed += (target - speed) * Math.min(1, dt * 4);
      if (!reduced) angle += ((Math.PI * 2) / PERIOD) * dt * speed;
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4);
      // Cursor parallax: tilt the ring a touch and shift the stage.
      // Narrow cards (phones): a taller, slimmer ring so labels stay inside the card.
      const narrow = w < 560;
      const rx = narrow ? Math.min(w * 0.3, 118) : Math.min(w * RX, 330);
      const ry = (narrow ? Math.min(h * 0.37, 150) : Math.min(h * RY, rx * 0.62)) * (1 + pointer.y * 0.12);
      const clearX = narrow ? 56 : CLEAR_X;
      const clearY = narrow ? 44 : CLEAR_Y;
      const ox = pointer.x * 10;
      const oy = pointer.y * 8;
      const t = now / 1000;
      DISCIPLINES.forEach((_, i) => {
        const a = angle + (i / DISCIPLINES.length) * Math.PI * 2;
        const depth = (Math.sin(a) + 1) / 2; // 0 = back, 1 = front
        let x = cx + Math.cos(a) * rx + ox * (0.5 + depth);
        const y = cy + Math.sin(a) * ry + oy * (0.5 + depth);
        if (narrow) {
          // Phones: labels never sit on "25+" / its caption, and never leave the card.
          const half = (nodes.current[i]?.offsetWidth ?? 80) / 2;
          const need = CENTRE_HALF_W + half + 6;
          const dy = y - cy;
          // 1 inside the centre band, easing to 0 over 26px above / below it.
          const band = Math.min(1, Math.max(0, Math.min(CENTRE_TOP + dy, CENTRE_BOTTOM - dy) / 26));
          const side = x >= cx ? 1 : -1;
          const dx = Math.abs(x - cx);
          if (dx < need) x = cx + side * (dx + (need - dx) * band);
          x = Math.min(w - half - 8, Math.max(half + 8, x));
        }
        const isActive = activeRef.current === i;
        const scale = 0.84 + depth * 0.24 + (isActive ? 0.12 : 0);
        const node = nodes.current[i];
        if (node) {
          node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          node.style.opacity = (0.55 + depth * 0.45 + (isActive ? 0.3 : 0)).toFixed(3);
          node.style.zIndex = String(Math.round(depth * 10) + (isActive ? 20 : 0));
        }
        // Links start on a clear ellipse around "25+" (never across the number/note).
        const vx = x - cx;
        const vy = y - cy;
        const len = Math.hypot(vx, vy) || 1;
        const ux = vx / len;
        const uy = vy / len;
        const clear = 1 / Math.sqrt((ux / clearX) ** 2 + (uy / clearY) ** 2);
        const sx = cx + ux * clear;
        const sy = cy + uy * clear;
        const line = lines.current[i];
        if (line) {
          line.setAttribute("x1", sx.toFixed(1));
          line.setAttribute("y1", sy.toFixed(1));
          line.setAttribute("x2", x.toFixed(1));
          line.setAttribute("y2", y.toFixed(1));
          line.style.opacity = (0.25 + depth * 0.35 + (isActive ? 0.4 : 0)).toFixed(3);
        }
        // Inward pulse: from the node towards the centre, staggered per node.
        const p = pulses.current[i];
        if (p) {
          const k = reduced ? 0.5 : (t * 0.35 + i / DISCIPLINES.length) % 1;
          const e = k * k; // accelerate into the centre
          p.setAttribute("cx", (x + (sx - x) * e).toFixed(1));
          p.setAttribute("cy", (y + (sy - y) * e).toFixed(1));
          p.style.opacity = (Math.sin(k * Math.PI) * (0.5 + depth * 0.5)).toFixed(3);
        }
      });
    };

    const loop = (now: number) => {
      layout(now);
      if (visible && !reduced) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      last = performance.now();
      if (visible) raf = requestAnimationFrame(loop);
    });
    io.observe(el);
    layout(performance.now());

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const leave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    const ro = new ResizeObserver(() => layout(performance.now()));
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const note = active === null ? null : DISCIPLINES[active];

  return (
    <div ref={stage} className="lead-stage">
      <div aria-hidden className="lead-stage__halo" />
      <svg className="lead-stage__links" aria-hidden>
        <defs>
          <linearGradient id="lead-link" x1="0" x2="1">
            <stop offset="0" stopColor="#6366F1" />
            <stop offset="1" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        {DISCIPLINES.map((d, i) => (
          <line
            key={`l-${d.label}`}
            ref={(el) => {
              lines.current[i] = el;
            }}
            stroke="url(#lead-link)"
            strokeWidth="1"
          />
        ))}
        {DISCIPLINES.map((d, i) => (
          <circle
            key={`p-${d.label}`}
            ref={(el) => {
              pulses.current[i] = el;
            }}
            r="2.6"
            fill="#22D3EE"
          />
        ))}
      </svg>

      {/* Centre: 25+ and the hover note */}
      <div className="lead-stage__centre">
        <span className="lead-number font-display">
          <Counter value={25} suffix="+" />
        </span>
        <p className="lead-stage__caption">{note ? note.label : "people led"}</p>
        <p className="lead-stage__note" aria-live="polite">
          {note ? note.note : "Engineers, designers, QA specialists and department heads."}
        </p>
      </div>

      {DISCIPLINES.map((d, i) => (
        <button
          key={d.label}
          type="button"
          ref={(el) => {
            nodes.current[i] = el;
          }}
          className={`lead-node ${active === i ? "lead-node--active" : ""}`}
          onPointerEnter={() => setActive(i)}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(i)}
          onBlur={() => setActive(null)}
          aria-label={`${d.label}: ${d.note}`}
        >
          <span aria-hidden className="lead-node__dot" />
          <Icon name={d.icon} />
          {d.label}
        </button>
      ))}
    </div>
  );
}
