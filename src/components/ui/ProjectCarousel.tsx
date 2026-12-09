"use client";
/**
 * ProjectCarousel.tsx  (v8)
 * Depth-stack carousel for the Projects section.
 *
 *   Layout ...... all cards share one CSS grid cell, so the stage is exactly
 *                 as tall as the TALLEST card (no fixed height, no inner
 *                 scrollbars). The front card is full size; the next two sit
 *                 behind it, smaller and offset to the right (depth stack).
 *   Transition .. (GSAP, ≈0.8 s, expo/power3)
 *                   - outgoing card recedes into the depth stack (scale down,
 *                     shift right, dim, slight blur);
 *                   - incoming card is revealed with a clip-path mask wipe and
 *                     goes blur → sharp;
 *                   - its text staggers in; its illustration moves with
 *                     parallax (slower than the mask).
 *   Controls .... arrows, dots with an autoplay progress line, keyboard ← →,
 *                 drag / swipe, autoplay that pauses on hover, focus and when
 *                 off-screen. No numbers or badges.
 *   Reduced ..... prefers-reduced-motion → instant swap, no autoplay.
 *   ATS ......... every card is real text in the DOM, plus an sr-only list.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import TechIcon from "@/components/ui/TechIcon";
import ProjectVisual, { ACCENT } from "@/components/ui/ProjectVisuals";
import type { Project } from "@/data/resume";

const CFG = {
  behind: 2, // cards visible behind the front one
  offsetX: 0.035, // right shift per depth step (fraction of card width)
  offsetXPhone: 0.024, // smaller peek on phones so the stack stays inside the page padding
  scaleStep: 0.045,
  duration: 0.85,
  autoplayMs: 6500,
};

/** Resting pose for a card at `depth` (0 = front). */
function pose(depth: number, cardW: number) {
  const visible = depth <= CFG.behind;
  return {
    // Hidden cards park on the last visible slot so nothing overflows the page.
    x: Math.min(depth, CFG.behind) * cardW * (cardW < 500 ? CFG.offsetXPhone : CFG.offsetX),
    scale: 1 - Math.min(depth, CFG.behind) * CFG.scaleStep,
    opacity: visible ? 1 - depth * 0.3 : 0,
    filter: depth === 0 ? "blur(0px)" : `blur(${depth * 0.6}px)`,
    clipPath: "inset(0% 0% 0% 0% round 28px)",
    // Scale from the right edge so the receding cards peek out as a stack.
    transformOrigin: "100% 50%",
  };
}

export interface ProjectCarouselProps {
  projects: Project[];
}

export default function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const total = projects.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const prev = useRef(0);
  const dir = useRef<1 | -1>(1);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shown = useRef(0);
  const drag = useRef({ x: 0, y: 0, dx: 0, active: false });

  const go = useCallback(
    (d: 1 | -1) => {
      dir.current = d;
      setIndex((i) => (i + d + total) % total);
    },
    [total],
  );
  const goTo = useCallback(
    (i: number) => {
      setIndex((cur) => {
        if (i === cur) return cur;
        const fwd = (i - cur + total) % total;
        dir.current = fwd <= total / 2 ? 1 : -1;
        return i;
      });
    },
    [total],
  );

  /* ── Layout + transition ─────────────────────────────────────────────── */
  useEffect(() => {
    const from = prev.current;
    prev.current = index;
    const cardW = cards.current[0]?.offsetWidth ?? 1000;
    tl.current?.progress(1).kill();

    // Settle every card except the incoming one at its depth pose.
    cards.current.forEach((card, i) => {
      if (!card) return;
      const depth = (i - index + total) % total;
      card.style.zIndex = String(total - depth);
      card.toggleAttribute("data-active", depth === 0);
      card.setAttribute("aria-hidden", depth === 0 ? "false" : "true");
      card.inert = depth !== 0;
    });

    const incoming = cards.current[index];
    if (!incoming) return;
    const firstRun = from === index;

    if (reduced || firstRun) {
      cards.current.forEach((card, i) => {
        if (card) gsap.set(card, pose((i - index + total) % total, cardW));
      });
      return;
    }

    const d = dir.current;
    const t = gsap.timeline({ defaults: { duration: CFG.duration } });
    tl.current = t;
    // Outgoing + the rest: recede / advance through the stack.
    cards.current.forEach((card, i) => {
      if (!card || i === index) return;
      const depth = (i - index + total) % total;
      t.to(card, { ...pose(depth, cardW), ease: "power3.inOut" }, 0);
    });
    // Incoming: mask wipe + blur → sharp + slight scale settle.
    incoming.style.zIndex = String(total + 1);
    t.fromTo(
      incoming,
      {
        x: 0,
        scale: 1.03,
        opacity: 1,
        filter: "blur(14px)",
        clipPath: d > 0 ? "inset(0% 0% 0% 100% round 28px)" : "inset(0% 100% 0% 0% round 28px)",
      },
      { ...pose(0, cardW), ease: "expo.out", duration: CFG.duration * 1.1 },
      0.05,
    );
    // The mask itself sweeps on a symmetric curve so the wipe reads clearly.
    t.to(
      incoming,
      { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "power3.inOut", duration: CFG.duration },
      0.05,
    );
    // Illustration parallax (moves slower than the mask).
    const art = incoming.querySelector(".project-card__art");
    if (art)
      t.fromTo(
        art,
        { xPercent: d * 14, scale: 1.08 },
        { xPercent: 0, scale: 1, ease: "expo.out", duration: 1.2 },
        0.05,
      );
    // Text stagger.
    const lines = incoming.querySelectorAll("[data-stagger-item]");
    t.fromTo(
      lines,
      { y: 22, opacity: 0 },
      { y: 0, opacity: 1, ease: "power3.out", duration: 0.7, stagger: 0.06 },
      0.22,
    );
    t.add(() => {
      incoming.style.zIndex = String(total);
    });
  }, [index, total, reduced]);

  /* ── Single-column layouts: stage height follows the ACTIVE card ──────────
     Cards share one grid cell, so by default the stage is as tall as the tallest card and
     shorter cards would leave a blank gap. Below 1024px we animate the stage to the active
     card's own height instead; the cards behind take the same height (overflow clipped), so
     the depth stack stays tidy. Desktop keeps the shared-height layout untouched. */
  useEffect(() => {
    const el = stage.current;
    const card = cards.current[index];
    if (!el || !card) return;
    const mq = window.matchMedia("(max-width: 1023px)");
    const fit = (animate: boolean) => {
      gsap.killTweensOf(el);
      if (!mq.matches) {
        el.style.height = "";
        cards.current.forEach((c) => {
          if (c) c.style.height = "";
        });
        return;
      }
      const outgoing = cards.current[shown.current];
      if (outgoing && outgoing !== card) outgoing.style.height = `${outgoing.offsetHeight}px`;
      card.style.height = "";
      const h = card.offsetHeight;
      const pad = parseFloat(getComputedStyle(el).paddingBottom) || 0;
      const settle = () =>
        cards.current.forEach((c, i) => {
          if (c && i !== index) c.style.height = `${h}px`;
        });
      const from = el.offsetHeight;
      if (animate && !reduced && from > 0 && Math.abs(from - (h + pad)) > 1) {
        gsap.fromTo(
          el,
          { height: from },
          { height: h + pad, duration: 0.7, ease: "power3.inOut", onComplete: settle },
        );
      } else {
        el.style.height = `${h + pad}px`;
        settle();
      }
    };
    fit(shown.current !== index);
    shown.current = index;
    const ro = new ResizeObserver(() => fit(false));
    ro.observe(card);
    const onMq = () => fit(false);
    mq.addEventListener("change", onMq);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, [index, reduced]);

  /* ── Re-pose on resize (card width changes the stack offsets) ── */
  useEffect(() => {
    const onResize = () => {
      const cardW = cards.current[0]?.offsetWidth ?? 1000;
      cards.current.forEach((card, i) => {
        if (card) gsap.set(card, { x: pose((i - prev.current + total) % total, cardW).x });
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [total]);

  /* ── Autoplay (paused on hover / focus / off-screen / reduced motion) ── */
  useEffect(() => {
    const bar = progress.current;
    if (reduced || paused || !inView) {
      if (bar) gsap.to(bar, { scaleX: 0, duration: 0.3 });
      return;
    }
    const tw = bar
      ? gsap.fromTo(
          bar,
          { scaleX: 0 },
          { scaleX: 1, duration: CFG.autoplayMs / 1000, ease: "none", onComplete: () => go(1) },
        )
      : gsap.delayedCall(CFG.autoplayMs / 1000, () => go(1));
    return () => {
      tw.kill();
    };
  }, [reduced, paused, inView, go, index]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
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

  /* ── Drag / swipe: the front card follows the pointer a little ── */
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    drag.current = { x: e.clientX, y: e.clientY, dx: 0, active: true };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const card = e.currentTarget.querySelector<HTMLElement>(".project-card[data-active]");
    if (card) {
      // Cursor spotlight + illustration parallax variables.
      const r = card.getBoundingClientRect();
      card.style.setProperty("--sx", `${e.clientX - r.left}px`);
      card.style.setProperty("--sy", `${e.clientY - r.top}px`);
      card.style.setProperty("--px", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
      card.style.setProperty("--py", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
    }
    if (!drag.current.active || reduced || !card) return;
    drag.current.dx = e.clientX - drag.current.x;
    if (Math.abs(drag.current.dx) > 6)
      gsap.set(card, { x: drag.current.dx * 0.35, rotation: drag.current.dx * 0.004 });
  };
  const endDrag = (e: React.PointerEvent) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    const card = cards.current[index];
    if (card) gsap.to(card, { x: 0, rotation: 0, duration: 0.5, ease: "power3.out" });
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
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
      <div
        ref={stage}
        className="project-carousel__stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
      >
        {projects.map((p, i) => (
          <article
            key={p.name}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className="project-card spotlight"
            style={{ ["--accent" as string]: ACCENT[i % ACCENT.length] }}
            aria-roledescription="slide"
            aria-label={p.name}
          >
            {/* Illustration */}
            <div className="project-card__visual" aria-hidden>
              <div className="project-card__art">
                <div className="project-card__parallax">
                  <ProjectVisual index={i} />
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="project-card__body">
              {p.role && (
                <p data-stagger-item className="project-card__role">
                  {p.role}
                </p>
              )}
              <h3
                data-stagger-item
                className="font-display text-ink text-2xl leading-tight font-bold tracking-tight sm:text-[2rem]"
              >
                {p.name}
              </h3>
              <p data-stagger-item className="mt-4 text-[15px] leading-relaxed text-slate-600 sm:text-base">
                {p.description}
              </p>
              <ul data-stagger-item aria-label="Tech stack" className="plain-list tech-grid mt-6">
                {p.tech.map((t) => (
                  <li key={t}>
                    <TechIcon label={t} />
                  </li>
                ))}
              </ul>
              <div data-stagger-item className="project-card__meta text-muted">
                <span className="project-card__platforms">
                  <span className="project-card__meta-label">Platforms</span>
                  <span>{p.platforms}</span>
                </span>
                {p.url && (
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-card__link font-semibold"
                  >
                    {p.url.replace("https://", "")} ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Controls (no numbers) */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="carousel-arrow"
            aria-label="Previous project"
            onClick={() => go(-1)}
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
          <button type="button" className="carousel-arrow" aria-label="Next project" onClick={() => go(1)}>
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
          <p className="sr-only" aria-live="polite">
            {projects[index].name}
          </p>
        </div>
        <div className="flex items-center gap-2" role="tablist" aria-label="Choose project">
          {projects.map((p, i) => (
            <button
              key={p.name}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${p.name}`}
              onClick={() => goTo(i)}
              className={`carousel-dot ${i === index ? "carousel-dot--active" : ""}`}
              style={{ ["--accent" as string]: ACCENT[i % ACCENT.length] }}
            >
              {i === index && <span ref={progress} className="carousel-dot__progress" />}
            </button>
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
