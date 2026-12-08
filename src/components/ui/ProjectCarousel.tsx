"use client";
/**
 * ProjectCarousel.tsx  (v3)
 * 3D card-stack / swap carousel for the Projects section.
 *
 *   Layout ..... cards are stacked with depth: the front card is centred and
 *                full size; the next cards sit behind it, slightly smaller,
 *                shifted to the right and lower, fading with depth.
 *   Swap ....... on next, the front card flies out to the left (slight
 *                rotation) and slides round to the back of the stack, while
 *                the cards behind glide forward — driven by GSAP with a soft
 *                spring-like ease ("back"/"expo").
 *   Controls ... prev/next arrows, numbered indicators (01 / 07 + dots),
 *                keyboard ← →, touch swipe / mouse drag, autoplay (paused on
 *                hover, focus and when off-screen).
 *   Reduced .... prefers-reduced-motion → simple cross-fade, no autoplay.
 *   ATS ........ every card is rendered in the DOM (real text). Cards far
 *                behind are only visually hidden (opacity 0), and a visually
 *                hidden list repeats all project names/descriptions.
 *
 * Each card keeps the cursor-follow holo glare (same --mx/--my trick as
 * TiltCard) and the light glass style.
 *
 * TWEAK: see the STACK config.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import TechIcon from "@/components/ui/TechIcon";
import type { Project } from "@/data/resume";

const STACK = {
  visibleBehind: 2, // cards visible behind the front one
  // Right shift per depth step, as a FRACTION of the card width. It must be
  // larger than the shrink caused by scaleStep so each back card peeks out.
  offsetX: 0.06,
  offsetXMobile: 0.045,
  offsetY: 0, // no vertical shift: the stack stays straight and aligned
  scaleStep: 0.05, // scale reduction per depth step
  depthZ: 0, // no translateZ: perspective would shrink/distort the back cards
  duration: 0.9, // s per swap
  autoplayMs: 5500,
};

/** Decorative accent gradients cycled per card (header band). */
const ACCENTS = [
  "from-electric/80 via-cyan/60 to-violet/70",
  "from-violet/80 via-electric/60 to-cyan/70",
  "from-cyan/80 via-electric/60 to-violet/70",
  "from-electric/80 via-violet/60 to-cyan/70",
];

/** Short line-art "system diagram" used in the card's visual panel. */
function DiagramArt({ seed }: { seed: number }) {
  // A tidy layered mini-architecture: 3 tiers of rounded blocks + connectors.
  const shift = (seed % 3) * 6;
  return (
    <svg viewBox="0 0 320 220" aria-hidden className="h-full w-full">
      <g fill="rgb(255 255 255 / 0.22)" stroke="rgb(255 255 255 / 0.75)" strokeWidth="1.2">
        <rect x={110 + shift} y="18" width="100" height="34" rx="8" />
        <rect x="50" y="92" width="80" height="34" rx="8" />
        <rect x={190 - shift} y="92" width="80" height="34" rx="8" />
        <rect x="30" y="166" width="70" height="32" rx="8" />
        <rect x="125" y="166" width="70" height="32" rx="8" />
        <rect x="220" y="166" width="70" height="32" rx="8" />
      </g>
      <g fill="none" stroke="rgb(255 255 255 / 0.7)" strokeWidth="1.2" strokeDasharray="4 4">
        <path d={`M${160 + shift} 52 L${160 + shift} 72 L90 72 L90 92`} />
        <path d={`M${160 + shift} 52 L${160 + shift} 72 L230 72 L${230 - shift} 92`} />
        <path d="M90 126 L90 146 L65 146 L65 166" />
        <path d="M90 126 L90 146 L160 146 L160 166" />
        <path d={`M${230 - shift} 126 L${230 - shift} 146 L255 146 L255 166`} />
      </g>
    </svg>
  );
}

export interface ProjectCarouselProps {
  projects: Project[];
}

export default function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const total = projects.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const prevIndex = useRef(0);
  const animating = useRef(false);
  const drag = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  const go = useCallback(
    (dir: 1 | -1) => {
      if (animating.current) return;
      setIndex((i) => (i + dir + total) % total);
    },
    [total],
  );
  const goTo = useCallback((i: number) => {
    if (animating.current) return;
    setIndex(i);
  }, []);

  /* ── Position cards in the stack ─────────────────────────────────────── */
  useEffect(() => {
    const mobile = window.innerWidth < 768;
    const cardW = cards.current[0]?.offsetWidth ?? 1000;
    const offX = cardW * (mobile ? STACK.offsetXMobile : STACK.offsetX);
    const from = prevIndex.current;
    const forward = (index - from + total) % total <= total / 2; // direction of travel

    cards.current.forEach((card, i) => {
      if (!card) return;
      const depth = (i - index + total) % total; // 0 = front
      const wasFront = i === from && from !== index;
      const visible = depth <= STACK.visibleBehind;

      if (reduced) {
        gsap.set(card, {
          x: 0,
          y: 0,
          z: 0,
          rotationZ: 0,
          scale: 1,
          opacity: depth === 0 ? 1 : 0,
          zIndex: depth === 0 ? 10 : 1,
          pointerEvents: depth === 0 ? "auto" : "none",
        });
        if (depth === 0 && from !== index) gsap.fromTo(card, { opacity: 0 }, { opacity: 1, duration: 0.5 });
        return;
      }

      const target = {
        x: depth * offX,
        y: depth * STACK.offsetY,
        z: depth * STACK.depthZ,
        rotationZ: 0, // no tilt on resting stack (kept straight, professional)
        scale: 1 - depth * STACK.scaleStep,
        opacity: visible ? 1 - depth * 0.18 : 0,
        zIndex: total - depth,
      };

      if (wasFront && forward) {
        // Front card flies out to the left, then slips round to the back.
        animating.current = true;
        const tl = gsap.timeline({
          onComplete: () => {
            animating.current = false;
          },
        });
        tl.to(card, {
          x: -offX * 3.2,
          y: -10,
          rotationZ: -7,
          scale: 0.96,
          duration: STACK.duration * 0.45,
          ease: "power2.in",
          zIndex: total + 1,
        })
          .set(card, { zIndex: target.zIndex })
          .to(card, {
            x: target.x,
            y: target.y,
            z: target.z,
            rotationZ: target.rotationZ,
            scale: target.scale,
            opacity: target.opacity,
            duration: STACK.duration * 0.55,
            ease: "back.out(1.2)", // ← spring-like settle
          });
      } else if (depth === 0 && !forward && from !== index) {
        // Prev: the card at the back flies in from the left to the front.
        animating.current = true;
        gsap.fromTo(
          card,
          { x: -offX * 3.2, rotationZ: -7, scale: 0.96 },
          {
            ...target,
            duration: STACK.duration,
            ease: "back.out(1.3)",
            onComplete: () => {
              animating.current = false;
            },
          },
        );
      } else {
        gsap.to(card, { ...target, duration: STACK.duration, ease: "expo.out" });
      }
      card.style.pointerEvents = depth === 0 ? "auto" : "none";
      card.setAttribute("aria-hidden", depth === 0 ? "false" : "true");
    });
    prevIndex.current = index;
  }, [index, total, reduced]);

  /* ── Autoplay (paused on hover/focus/off-screen/reduced motion) ──────── */
  useEffect(() => {
    if (reduced || paused || !inView) return;
    const id = window.setInterval(() => go(1), STACK.autoplayMs);
    return () => window.clearInterval(id);
  }, [reduced, paused, inView, go]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ── Keyboard ── */
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };

  /* ── Drag / swipe ── */
  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, active: true };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  };

  /* ── Cursor-follow glare on cards ── */
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div
      ref={root}
      className="project-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
    >
      {/* Stage */}
      <div
        className="project-carousel__stage"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current.active = false)}
      >
        {projects.map((p, i) => (
          <article
            key={p.name}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className="project-card holo glass gradient-border"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${total}: ${p.name}`}
            onPointerMove={onPointerMove}
          >
            {/* Visual panel */}
            <div className={`project-card__visual bg-gradient-to-br ${ACCENTS[i % ACCENTS.length]}`}>
              <div className="grid-backdrop absolute inset-0 opacity-40" />
              <div className="absolute inset-6 sm:inset-8">
                <DiagramArt seed={i} />
              </div>
              <span className="font-display absolute top-5 left-5 rounded-full border border-white/60 bg-white/25 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-white uppercase backdrop-blur">
                {i === 0 ? "Featured" : "Project"}
              </span>
              <span className="font-display absolute right-5 bottom-3 text-5xl font-bold text-white/85 sm:text-6xl">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>

            {/* Content */}
            <div className="project-card__body">
              <p className="eyebrow mb-3">
                Project {String(i + 1).padStart(2, "0")}{" "}
                <span className="text-slate-400">/ {String(total).padStart(2, "0")}</span>
              </p>
              <h3 className="font-display text-ink text-2xl font-bold tracking-tight sm:text-3xl">
                {p.name}
              </h3>
              {p.role && <p className="text-electric mt-2 text-sm font-semibold">{p.role}</p>}
              <p className="mt-4 text-[15px] leading-relaxed text-slate-600 sm:text-base">{p.description}</p>
              <ul aria-label="Tech stack" className="mt-5 flex flex-wrap gap-1.5">
                {p.tech.map((t) => (
                  <li key={t}>
                    <TechIcon label={t} />
                  </li>
                ))}
              </ul>
              <div className="text-muted mt-auto flex flex-wrap items-center justify-between gap-3 pt-5 text-xs">
                <span>Platforms: {p.platforms}</span>
                {p.url && (
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-electric font-semibold hover:underline"
                  >
                    {p.url.replace("https://", "")} ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Controls */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="carousel-arrow"
            onClick={() => go(-1)}
            aria-label="Previous project"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </button>
          <button type="button" className="carousel-arrow" onClick={() => go(1)} aria-label="Next project">
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M5 12h14" />
              <path d="M12 5l7 7-7 7" />
            </svg>
          </button>
          <p className="font-display text-ink ml-2 text-sm font-semibold tabular-nums" aria-live="polite">
            {String(index + 1).padStart(2, "0")}
            <span className="text-slate-400"> / {String(total).padStart(2, "0")}</span>
          </p>
        </div>
        <div className="flex items-center gap-2" role="tablist" aria-label="Choose project">
          {projects.map((p, i) => (
            <button
              key={p.name}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show project ${i + 1}: ${p.name}`}
              onClick={() => goTo(i)}
              className={`carousel-dot ${i === index ? "carousel-dot--active" : ""}`}
            />
          ))}
        </div>
      </div>

      {/* ATS / screen-reader: complete list of all projects as plain text */}
      <ol className="sr-only">
        {projects.map((p) => (
          <li key={`sr-${p.name}`}>
            <h3>{p.name}</h3>
            {p.role && <p>{p.role}</p>}
            <p>{p.description}</p>
            <p>Tech: {p.tech.join(", ")}</p>
            <p>Platforms: {p.platforms}</p>
            {p.url && <a href={p.url}>{p.url}</a>}
          </li>
        ))}
      </ol>
    </div>
  );
}
