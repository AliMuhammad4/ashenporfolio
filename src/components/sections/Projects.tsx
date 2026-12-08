/**
 * Projects.tsx
 * Projects in two tiers:
 *   1. FEATURED — the first project gets a large split layout: a generated
 *      "atom" visual panel (orbit rings + glowing core, pure CSS) beside the
 *      full description.
 *   2. GRID — the remaining projects as 3D tilt cards with holographic shimmer
 *      and a cursor-following glare.
 * Tech stacks use <TechIcon> (brand logos from simple-icons).
 */

import SectionHeading from "@/components/ui/SectionHeading";
import TechIcon from "@/components/ui/TechIcon";
import TiltCard from "@/components/ui/TiltCard";
import { projects, type Project } from "@/data/resume";

/** Gradient pairs cycled across cards for the decorative header. */
const VISUALS = [
  ["from-electric/60", "to-cyan/50"],
  ["from-violet/60", "to-electric/50"],
  ["from-cyan/60", "to-violet/50"],
] as const;

/** Decorative atom artwork (CSS only) used in project visuals. */
function AtomArt({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`relative ${className}`}>
      <div className="from-electric via-cyan to-violet absolute inset-[38%] rounded-full bg-gradient-to-br shadow-[0_0_50px_10px_rgb(59_130_246/0.35)]" />
      {[0, 60, 120].map((deg) => (
        <div
          key={deg}
          className="absolute inset-0 rounded-[50%] border border-white/70"
          style={{ transform: `rotate(${deg}deg) scaleY(0.38)` }}
        />
      ))}
      <div className="spin-slow absolute inset-[6%] rounded-[50%] border border-dashed border-white/50" />
    </div>
  );
}

function TechList({ tech }: { tech: string[] }) {
  return (
    <ul aria-label="Tech stack" className="flex flex-wrap gap-1.5">
      {tech.map((t) => (
        <li key={t}>
          <TechIcon label={t} />
        </li>
      ))}
    </ul>
  );
}

function ProjectMeta({ p }: { p: Project }) {
  return (
    <div className="text-muted mt-5 flex items-center justify-between gap-3 text-xs">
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
  );
}

export default function Projects() {
  const [featured, ...rest] = projects;

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-28"
    >
      <SectionHeading
        id="projects-title"
        index="04"
        eyebrow="Projects"
        title="Selected work,"
        accent="at production scale."
        intro="Government platforms, AI booking systems, RAG bot builders, CRMs and learning platforms."
      />

      {/* ── 1. Featured project ─────────────────────────────────────── */}
      <div data-reveal className="mb-8">
        <TiltCard className="gradient-border grid overflow-hidden lg:grid-cols-[1fr_1.15fr]">
          <div className="from-electric/70 via-cyan/50 to-violet/70 relative min-h-[260px] overflow-hidden bg-gradient-to-br lg:min-h-[420px]">
            <div className="grid-backdrop absolute inset-0 opacity-60" />
            <AtomArt className="absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 sm:h-72 sm:w-72" />
            <span className="font-display absolute top-6 left-6 rounded-full border border-white/60 bg-white/30 px-3 py-1 text-xs font-semibold tracking-widest text-white uppercase backdrop-blur">
              Featured
            </span>
            <span className="font-display absolute right-6 bottom-4 [transform:translateZ(50px)] text-7xl font-bold text-white/70">
              01
            </span>
          </div>
          <div className="flex [transform:translateZ(30px)] flex-col justify-center p-7 sm:p-10">
            <h3 className="font-display text-ink text-2xl font-bold tracking-tight sm:text-3xl">
              {featured.name}
            </h3>
            {featured.role && <p className="text-electric mt-2 text-sm font-semibold">{featured.role}</p>}
            <p className="mt-4 text-base leading-relaxed text-slate-600">{featured.description}</p>
            <div className="mt-6">
              <TechList tech={featured.tech} />
            </div>
            <ProjectMeta p={featured} />
          </div>
        </TiltCard>
      </div>

      {/* ── 2. Grid ─────────────────────────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-stagger="0.1">
        {rest.map((p, i) => {
          const [from, to] = VISUALS[(i + 1) % VISUALS.length];
          return (
            <div key={p.name} data-reveal>
              <TiltCard className="gradient-border flex h-full flex-col overflow-hidden">
                <div aria-hidden className="relative h-32 overflow-hidden rounded-t-3xl">
                  <div className={`absolute inset-0 bg-gradient-to-br ${from} ${to}`} />
                  <AtomArt className="absolute -right-6 -bottom-10 h-40 w-40 opacity-80" />
                  <span className="font-display absolute bottom-3 left-6 [transform:translateZ(40px)] text-5xl font-bold text-white/80">
                    {String(i + 2).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex flex-1 [transform:translateZ(30px)] flex-col p-6">
                  <h3 className="font-display text-ink text-lg font-bold">{p.name}</h3>
                  {p.role && <p className="text-electric mt-1 text-sm font-semibold">{p.role}</p>}
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{p.description}</p>
                  <div className="mt-5">
                    <TechList tech={p.tech} />
                  </div>
                  <ProjectMeta p={p} />
                </div>
              </TiltCard>
            </div>
          );
        })}
      </div>
    </section>
  );
}
