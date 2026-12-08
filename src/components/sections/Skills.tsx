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
 * All skill text is semantic HTML (<h3>/<ul>/<li>) so it stays ATS-readable.
 */

import { useEffect, useRef } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { ArchitectureScene } from "@/components/three";
import { skillGroups } from "@/data/resume";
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

/** Delivery/PM row shown under the tiers (the sprint ring around the base). */
const DELIVERY_GROUP = 5;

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
        intro="Every skill sits on a layer of the systems I design: clients, APIs, services, AI, data and cloud. Scroll to see the architecture open up into its layers."
      />

      {/* Scroll track: the 3D view stays pinned on the left while the tier
          rows scroll by on the right; progress drives the exploded view. */}
      <div ref={trackRef} className="relative lg:min-h-[200vh]">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          {/* ── Architecture (exploded by scroll) ─────────────────────── */}
          <div
            ref={mountRef}
            aria-hidden
            className="relative h-[420px] w-full sm:h-[520px] lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]"
          >
            <div className="from-electric/10 via-cyan/5 to-violet/10 absolute inset-[8%] rounded-full bg-gradient-to-br blur-3xl" />
            <div ref={visibleRef} className="absolute inset-0">
              {mounted && <ArchitectureScene mode="skills" explodedRef={explodedRef} active={onScreen} />}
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
                  className="arch-tier-row glass rounded-2xl px-4 py-3"
                  style={{ ["--accent" as string]: tier.accent }}
                >
                  <h3 className="font-display text-ink flex items-center gap-2 text-sm font-semibold">
                    <span className="arch-tier-row__no">{tier.no}</span>
                    {tier.name}
                  </h3>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {skillsFor(tier).map((s) => (
                      <li key={s} className="chip">
                        {s}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
              {/* Delivery / project management — the sprint ring around the base */}
              <li className="arch-tier-row arch-tier-row--delivery rounded-2xl px-4 py-3">
                <h3 className="font-display text-ink flex items-center gap-2 text-sm font-semibold">
                  <span className="arch-tier-row__no">↻</span>
                  {skillGroups[DELIVERY_GROUP].title} · Plan → Build → Test → Release
                </h3>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {skillGroups[DELIVERY_GROUP].skills.map((s) => (
                    <li key={s} className="chip">
                      {s}
                    </li>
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
