/**
 * Projects.tsx
 * Featured projects as 3D tilt cards with holographic shimmer.
 * Each card has a generated "visual" header (layered gradient orbs, unique per
 * project via its index) so no screenshots are needed.
 */

import SectionHeading from "@/components/ui/SectionHeading";
import TiltCard from "@/components/ui/TiltCard";
import { projects } from "@/data/resume";

/** Gradient pairs cycled across cards for the decorative header. */
const VISUALS = [
  ["from-electric/50", "to-cyan/40"],
  ["from-violet/50", "to-electric/40"],
  ["from-cyan/50", "to-violet/40"],
] as const;

export default function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-28"
    >
      <SectionHeading
        id="projects-title"
        eyebrow="04 — Projects"
        title="Selected work,"
        accent="at production scale."
        intro="Government platforms, AI booking systems, RAG bot builders, CRMs and learning platforms."
      />

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => {
          const [from, to] = VISUALS[i % VISUALS.length];
          return (
            <div
              key={p.name}
              data-reveal
              data-reveal-delay={String((i % 2) * 0.1)}
              className={i === 0 ? "md:col-span-2" : ""}
            >
              <TiltCard className="flex h-full flex-col overflow-hidden">
                {/* Decorative visual header */}
                <div aria-hidden className="relative h-28 overflow-hidden rounded-t-3xl">
                  <div className={`absolute inset-0 bg-gradient-to-br ${from} ${to}`} />
                  <div className="absolute -top-10 -right-6 h-40 w-40 rounded-full bg-white/50 blur-2xl" />
                  <div className="grid-backdrop absolute inset-0 opacity-70" />
                  <span className="font-display absolute bottom-3 left-6 [transform:translateZ(40px)] text-5xl font-bold text-white/80">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Content (lifted in Z for depth while tilting) */}
                <div className="flex flex-1 [transform:translateZ(30px)] flex-col p-6 sm:p-7">
                  <h3 className="font-display text-ink text-xl font-bold">{p.name}</h3>
                  {p.role && <p className="text-electric mt-1 text-sm font-semibold">{p.role}</p>}
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{p.description}</p>

                  <ul aria-label="Tech stack" className="mt-5 flex flex-wrap gap-1.5">
                    {p.tech.map((t) => (
                      <li key={t} className="chip">
                        {t}
                      </li>
                    ))}
                  </ul>

                  <div className="text-muted mt-5 flex items-center justify-between text-xs">
                    <span>Platforms: {p.platforms}</span>
                    {p.url && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-electric font-semibold hover:underline"
                      >
                        {p.url.replace("https://", "")} ↗
                      </a>
                    )}
                  </div>
                </div>
              </TiltCard>
            </div>
          );
        })}
      </div>
    </section>
  );
}
