"use client";
/**
 * Skills.tsx
 * Skills section: the interactive 3D skills sphere next to the full,
 * ATS-readable skill lists (grouped, as semantic <ul>s).
 *
 * The sphere and the HTML chips share one `active` label: hovering either side
 * highlights the matching item on the other.
 */

import { useState } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { SkillsSphere } from "@/components/three";
import { skillGroups, sphereSkills } from "@/data/resume";
import { useInView, useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";

/** Lower-cased alphanumeric version of a string, for loose matching. */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** First sphere label that appears inside a (longer) chip text, if any. */
function sphereLabelFor(chip: string): string | null {
  const c = norm(chip);
  return sphereSkills.find((label) => c.includes(norm(label.split(" /")[0]))) ?? null;
}

export default function Skills() {
  const [active, setActive] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();
  // Mount lazily when near the viewport; pause rendering when it scrolls away.
  const { ref: mountRef, inView: mounted } = useInView<HTMLDivElement>("300px", true);
  const { ref: visibleRef, inView: onScreen } = useInView<HTMLDivElement>("0px");

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-28"
    >
      <SectionHeading
        id="skills-title"
        index="02"
        eyebrow="Skills"
        title="A full-stack toolkit,"
        accent="architected."
        intro="Drag the globe to explore. Hover a skill on either side to light it up."
      />

      <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
        {/* ── 3D sphere (or a static cloud for reduced motion) ───────────── */}
        <div
          ref={mountRef}
          className="relative mx-auto aspect-square w-full max-w-[520px] lg:sticky lg:top-28"
          data-reveal
        >
          <div
            aria-hidden
            className="from-electric/15 via-cyan/10 to-violet/15 absolute inset-[12%] rounded-full bg-gradient-to-br blur-3xl"
          />
          <div ref={visibleRef} className="absolute inset-0">
            {reduced ? (
              <ul aria-hidden className="flex h-full flex-wrap content-center justify-center gap-2 p-6">
                {sphereSkills.map((s) => (
                  <li key={s} className="chip">
                    {s}
                  </li>
                ))}
              </ul>
            ) : (
              mounted && (
                <SkillsSphere
                  skills={sphereSkills}
                  active={active}
                  onActiveChange={setActive}
                  mobile={mobile}
                  running={onScreen}
                />
              )
            )}
          </div>
        </div>

        {/* ── Semantic, ATS-friendly skill groups ───────────────────────── */}
        <div className="grid gap-4 sm:grid-cols-2">
          {skillGroups.map((group, i) => (
            <div
              key={group.title}
              data-reveal
              data-reveal-delay={String((i % 2) * 0.08)}
              className="glass rounded-2xl p-5"
            >
              <h3 className="font-display text-ink mb-3 text-sm font-semibold">{group.title}</h3>
              <ul className="flex flex-wrap gap-1.5">
                {group.skills.map((skill) => {
                  const label = sphereLabelFor(skill);
                  return (
                    <li
                      key={skill}
                      className="chip"
                      data-active={!!label && label === active}
                      onPointerEnter={() => label && setActive(label)}
                      onPointerLeave={() => label && setActive(null)}
                    >
                      {skill}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
