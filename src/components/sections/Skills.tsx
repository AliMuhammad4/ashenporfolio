"use client";
/**
 * Skills.tsx
 * Skills section built around the v4 isometric "living system architecture".
 *
 *   Desktop (lg+): a tall scroll track with a sticky stage. As the user
 *   scrolls through it, the assembled architecture slowly separates into an
 *   EXPLODED VIEW (scroll-driven, scrubbed). On the right, one HTML row per
 *   tier (top tier first) lists that tier's real skills from the resume, and
 *   the row of the tier currently "passing" the viewport centre lights up.
 *
 *   Phones / reduced motion: the exploded view is shown statically and the
 *   tier rows are stacked below it (no pinning).
 *
 *   Lead cards (v8): two large premium cards come FIRST — Solution
 *   Architecture and Project & Delivery Management — because they are his
 *   strongest angles (resume: Solution Architect on PITB, Senior Project
 *   Manager at Senarios, Co-Founder & PM at Mettlesol).
 *
 * All skill text is semantic HTML (<h3>/<ul>/<li>) so it stays ATS-readable.
 */

import { useEffect, useRef } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { ArchitectureScene } from "@/components/three";
import MobileArchStack from "@/components/three/MobileArchStack";
import { leadSkills, skillGroups } from "@/data/resume";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useInView, usePrefersReducedMotion } from "@/lib/hooks";

/** One architecture tier, mapped to resume skill groups (top tier first). */
interface TierInfo {
  no: string;
  name: string;
  accent: string;
  /** Indexes into `skillGroups` whose skills belong to this tier. */
  groups: number[];
}

const TIERS_TOP_DOWN: TierInfo[] = [
  { no: "01", name: "Clients · Web & Mobile", accent: "#3B82F6", groups: [0] },
  { no: "02", name: "API Gateway · Auth", accent: "#0EA5E9", groups: [1] },
  { no: "03", name: "Microservices", accent: "#6366F1", groups: [] },
  { no: "04", name: "AI Layer · LLM & RAG", accent: "#8B5CF6", groups: [2] },
  { no: "05", name: "Data · PostgreSQL, MongoDB, Search", accent: "#06B6D4", groups: [3] },
  { no: "06", name: "Cloud · AWS & DevOps", accent: "#0891B2", groups: [4] },
];

/** Skills shown for the Microservices tier (subset of Backend & Cloud groups). */
const MICROSERVICES_SKILLS = [
  "Microservices Architecture",
  "Node.js",
  "REST APIs",
  "WebSockets",
  "MERN Stack",
  "MEAN Stack",
];

/** Delivery-lifecycle row (the Plan/Build/Test/Release orbit around the base). */
const DELIVERY_SKILLS = [
  "Sprint planning & estimation",
  "GitHub Actions CI/CD",
  "Automated testing, deployment & rollback",
  "Release management & production readiness",
];

function skillsFor(tier: TierInfo): string[] {
  if (tier.no === "03") return MICROSERVICES_SKILLS;
  return tier.groups.flatMap((g) => skillGroups[g]?.skills ?? []);
}

export default function Skills() {
  const reduced = usePrefersReducedMotion();
  const explodedRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<(HTMLLIElement | null)[]>([]);
  // Mount lazily when near the viewport; pause rendering when it scrolls away.
  const { ref: mountRef, inView: mounted } = useInView<HTMLDivElement>("300px", true);
  const { ref: visibleRef, inView: onScreen } = useInView<HTMLDivElement>("0px");

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const desktop = window.matchMedia("(min-width: 1024px)");

    // Reduced motion or phones: show the exploded view straight away.
    if (reduced || !desktop.matches) {
      explodedRef.current = 1;
      return;
    }

    // Scroll-driven exploded view: 0 (assembled) → 1 (exploded) across the
    // sticky track, starting once the stage is pinned.
    const st = ScrollTrigger.create({
      trigger: track,
      // From when the 3D panel pins (top ≈ navbar) until the track ends.
      start: "top 12%",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: (self) => {
        const p = gsap.utils.clamp(0, 1, (self.progress - 0.1) / 0.7);
        explodedRef.current = p;
        // Highlight the tier row that matches the current scroll position.
        const idx = Math.min(TIERS_TOP_DOWN.length - 1, Math.floor(p * TIERS_TOP_DOWN.length));
        rowsRef.current.forEach((row, i) => row?.setAttribute("data-active", String(i === idx)));
      },
    });
    return () => st.kill();
  }, [reduced]);

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="relative mx-auto max-w-[96rem] scroll-mt-24 px-6 py-28"
    >
      <SectionHeading
        id="skills-title"
        index="02"
        eyebrow="Skills"
        title="A full-stack toolkit,"
        accent="architected."
        intro="Architecture and delivery lead the way. Every other skill sits on a layer of the systems I design: clients, APIs, services, AI, data and cloud."
      />

      {/* ── Lead capabilities (first, large) ─────────────────────────── */}
      <div className="mb-20 grid gap-6 lg:grid-cols-2" data-stagger="0.12">
        {leadSkills.map((lead, i) => (
          <article
            key={lead.title}
            data-reveal
            className="lead-card glass spotlight relative overflow-hidden rounded-[1.75rem] p-8 sm:p-10"
            style={{ ["--accent" as string]: i === 0 ? "#3B82F6" : "#8B5CF6" }}
          >
            <div aria-hidden className="lead-card__glow" />
            <div className="relative flex items-start gap-5">
              <span aria-hidden className="lead-card__icon">
                {i === 0 ? <ArchitectureIcon /> : <DeliveryIcon />}
              </span>
              <div>
                <p className="eyebrow">Lead capability</p>
                <h3 className="font-display text-ink mt-2 text-2xl font-bold tracking-tight sm:text-[1.9rem]">
                  {lead.title}
                </h3>
              </div>
            </div>
            <p className="relative mt-5 max-w-[60ch] text-base leading-relaxed text-slate-600">
              {lead.summary}
            </p>
            <ul className="plain-list plain-list--cols plain-list--lg relative mt-7">
              {lead.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <div className="lead-card__proof relative mt-8 pt-5">
              <p className="sr-only">Where:</p>
              <ul className="flex flex-col gap-1.5 text-sm text-slate-500">
                {lead.proof.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <span aria-hidden className="lead-card__tick" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      <h3 className="font-display text-ink mb-3 text-xl font-semibold tracking-tight sm:text-2xl">
        The full stack, layer by layer
      </h3>
      <p className="text-muted mb-10 max-w-[68ch]">
        Scroll to open the architecture into its layers. Each layer lists the skills I use there.
      </p>

      {/* Scroll track: the 3D view stays pinned on the left while the tier
          rows scroll by on the right; progress drives the exploded view. */}
      <div ref={trackRef} className="relative lg:min-h-[200vh]">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          {/* ── Architecture (exploded by scroll) ─────────────────────── */}
          <div
            ref={mountRef}
            aria-hidden
            className="skills-arch-panel relative h-[420px] w-full sm:h-[520px] lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]"
          >
            <div className="from-electric/10 via-cyan/5 to-violet/10 absolute inset-[8%] rounded-full bg-gradient-to-br blur-3xl" />
            <div ref={visibleRef} className="absolute inset-0">
              {mounted && <ArchitectureScene mode="skills" explodedRef={explodedRef} active={onScreen} />}
            </div>
            {/* Phones: labelled SVG stack instead of the small unlabelled WebGL diagram. */}
            <div className="m-arch-skills md:hidden">
              <MobileArchStack />
            </div>
          </div>

          {/* ── Tier skill rows (semantic HTML) ───────────────────────── */}
          <div className="lg:flex lg:min-h-[200vh] lg:flex-col lg:justify-between">
            <ol className="arch-tier-list flex flex-col gap-2.5 lg:flex-1 lg:justify-around lg:py-6">
              {TIERS_TOP_DOWN.map((tier, i) => (
                <li
                  key={tier.no}
                  ref={(el) => {
                    rowsRef.current[i] = el;
                  }}
                  className="arch-tier-row glass spotlight rounded-2xl px-5 py-4"
                  style={{ ["--accent" as string]: tier.accent }}
                >
                  <h3 className="font-display text-ink flex items-center gap-2.5 text-sm font-semibold">
                    <span aria-hidden className="arch-tier-row__dot" />
                    {tier.name}
                  </h3>
                  <ul className="plain-list plain-list--cols mt-4">
                    {skillsFor(tier).map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </li>
              ))}
              {/* Delivery / project management — the sprint ring around the base */}
              <li className="arch-tier-row arch-tier-row--delivery spotlight rounded-2xl px-5 py-4">
                <h3 className="font-display text-ink flex items-center gap-2.5 text-sm font-semibold">
                  <span aria-hidden className="arch-tier-row__dot" />
                  Delivery lifecycle · Plan, Build, Test, Release
                </h3>
                <ul className="plain-list plain-list--cols mt-4">
                  {DELIVERY_SKILLS.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Lead-card line icons (decorative) ─────────────────────────────────── */
function ArchitectureIcon() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="11" y="3.5" width="10" height="6" rx="1.6" />
      <rect x="3.5" y="22.5" width="9" height="6" rx="1.6" />
      <rect x="19.5" y="22.5" width="9" height="6" rx="1.6" />
      <path d="M16 9.5v5.5M8 22.5V17h16v5.5" strokeLinecap="round" />
    </svg>
  );
}

function DeliveryIcon() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M26 16a10 10 0 1 1-3-7.1" strokeLinecap="round" />
      <path d="M26 5v5h-5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 16.5l3.2 3.2L21 13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
