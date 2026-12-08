/**
 * Highlights.tsx
 * Bento-style grid of key achievements (facts from the resume only).
 * Cards have animated gradient borders and a soft glow that follows nothing —
 * just a hover lift + colour shift. Staggered cinematic reveal.
 */

import SectionHeading from "@/components/ui/SectionHeading";
import { highlights } from "@/data/resume";

/** Grid spans per bento size (desktop 6-column grid). */
const SPAN: Record<string, string> = {
  lg: "md:col-span-4 md:row-span-2",
  md: "md:col-span-2",
  sm: "md:col-span-2",
};

/**
 * Visual for the large Leadership card: a faint giant "25+" with orbiting
 * team-member dots — fills the open top area so the card feels balanced.
 */
function LeadershipVisual() {
  const dots = [
    { x: 300, y: 40 },
    { x: 420, y: 70 },
    { x: 470, y: 150 },
    { x: 380, y: 190 },
    { x: 260, y: 160 },
    { x: 230, y: 90 },
    { x: 340, y: 110 },
  ];
  return (
    <div
      aria-hidden
      className="pointer-events-none relative h-52 w-full sm:h-60 md:absolute md:inset-x-0 md:top-0 md:h-[62%]"
    >
      <svg viewBox="0 0 560 240" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="lead-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3B82F6" />
            <stop offset="0.5" stopColor="#06B6D4" />
            <stop offset="1" stopColor="#8B5CF6" />
          </linearGradient>
          <radialGradient id="lead-glow" cx="0.62" cy="0.45" r="0.5">
            <stop offset="0" stopColor="#A5B4FC" stopOpacity="0.35" />
            <stop offset="1" stopColor="#A5B4FC" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="560" height="240" fill="url(#lead-glow)" />
        {/* Orbit rings around the number */}
        <g fill="none" stroke="url(#lead-grad)" strokeOpacity="0.45" strokeWidth="1.2">
          <ellipse cx="350" cy="115" rx="200" ry="62" transform="rotate(-12 350 115)" />
          <ellipse cx="350" cy="115" rx="200" ry="62" transform="rotate(28 350 115)" />
          <ellipse cx="350" cy="115" rx="150" ry="95" transform="rotate(70 350 115)" />
        </g>
        {/* Outlined giant stat (resume fact: 25+ team members) */}
        <text
          x="350"
          y="160"
          textAnchor="middle"
          fontFamily="var(--font-space-grotesk), sans-serif"
          fontSize="170"
          fontWeight="700"
          letterSpacing="-8"
          fill="url(#lead-grad)"
          fillOpacity="0.12"
          stroke="url(#lead-grad)"
          strokeOpacity="0.5"
          strokeWidth="1.5"
        >
          25+
        </text>
        {/* Team "electrons" */}
        {dots.map((d, i) => (
          <g key={i}>
            <circle
              cx={d.x}
              cy={d.y}
              r="11"
              fill="#fff"
              fillOpacity="0.9"
              stroke="url(#lead-grad)"
              strokeOpacity="0.6"
            />
            <circle cx={d.x} cy={d.y - 2.5} r="3" fill="url(#lead-grad)" />
            <path
              d={`M${d.x - 5.5} ${d.y + 6} a5.5 4.5 0 0 1 11 0`}
              fill="url(#lead-grad)"
              fillOpacity="0.8"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function Highlights() {
  return (
    <section
      id="highlights"
      aria-labelledby="highlights-title"
      className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-24"
    >
      <SectionHeading
        id="highlights-title"
        index="★"
        eyebrow="Highlights"
        title="What I bring to"
        accent="a team."
      />
      <div
        className="grid [grid-auto-flow:dense] auto-rows-[minmax(180px,auto)] gap-5 md:grid-cols-6"
        data-stagger="0.09"
      >
        {highlights.map((h) => (
          <article
            key={h.title}
            data-reveal
            className={`glass gradient-border group relative flex flex-col justify-end gap-4 overflow-hidden rounded-3xl p-7 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1.5 ${SPAN[h.size]}`}
          >
            <div
              aria-hidden
              className="from-electric/20 via-cyan/10 to-violet/20 absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-gradient-to-br blur-3xl transition-opacity duration-700 group-hover:opacity-100"
            />
            {h.size === "md" && (
              // Small atom line-art in the corner of the medium cards.
              <svg
                viewBox="0 0 300 200"
                aria-hidden
                className="pointer-events-none absolute -top-8 right-0 h-36 w-56 opacity-70"
              >
                <defs>
                  <linearGradient id={`hl-${h.kicker.replace(/\W/g, "")}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#3B82F6" stopOpacity="0.55" />
                    <stop offset="0.5" stopColor="#06B6D4" stopOpacity="0.35" />
                    <stop offset="1" stopColor="#8B5CF6" stopOpacity="0.55" />
                  </linearGradient>
                </defs>
                <g fill="none" stroke={`url(#hl-${h.kicker.replace(/\W/g, "")})`} strokeWidth="1.2">
                  <ellipse cx="150" cy="100" rx="135" ry="48" transform="rotate(22 150 100)" />
                  <ellipse cx="150" cy="100" rx="135" ry="48" transform="rotate(-22 150 100)" />
                  <ellipse cx="150" cy="100" rx="135" ry="48" transform="rotate(90 150 100)" />
                </g>
                <circle cx="150" cy="100" r="16" fill={`url(#hl-${h.kicker.replace(/\W/g, "")})`} />
              </svg>
            )}
            {h.size === "lg" && <LeadershipVisual />}
            <div className="relative">
              <p className="eyebrow relative mb-3">{h.kicker}</p>
              <h3
                className={`font-display text-ink relative font-bold tracking-tight ${h.size === "lg" ? "text-3xl sm:text-4xl" : "text-xl"}`}
              >
                {h.title}
              </h3>
              <p className="relative mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {h.description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
