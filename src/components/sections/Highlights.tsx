/**
 * Highlights.tsx
 * Bento-style grid of key achievements (facts from the resume only).
 * Cards have animated gradient borders and a soft glow that follows nothing —
 * just a hover lift + colour shift. Staggered cinematic reveal.
 */

import Counter from "@/components/ui/Counter";
import SectionHeading from "@/components/ui/SectionHeading";
import { highlights } from "@/data/resume";

/** Grid spans per bento size (desktop 6-column grid). */
const SPAN: Record<string, string> = {
  lg: "md:col-span-4 md:row-span-2",
  md: "md:col-span-2",
  sm: "md:col-span-2",
};

/* ═══════════════════════════════════════════════════════════════════════════
 * Small per-card visuals (v3): each relates to its content, same restrained
 * line-art language (thin indigo lines, small chips, gentle motion).
 * ═══════════════════════════════════════════════════════════════════════════ */
function Chip({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`hl-chip ${className}`}>{children}</span>;
}

function HighlightVisual({ kicker }: { kicker: string }) {
  const wrap =
    "hl-visual pointer-events-none relative -mx-7 -mt-7 mb-2 flex h-28 w-[calc(100%+3.5rem)] items-center overflow-hidden px-6";
  if (kicker === "AI") {
    // RAG pipeline: documents → retrieval → LLM → answer
    return (
      <div aria-hidden className={wrap}>
        <div className="flex h-full items-center justify-between gap-2">
          {["Docs", "Retrieve", "LLM", "Answer"].map((s, i) => (
            <div key={s} className="flex flex-1 items-center gap-2">
              <Chip className="hl-float">{s}</Chip>
              {i < 3 && <span className="hl-flow flex-1" />}
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (kicker === "Cloud & DevOps") {
    // CI/CD pipeline stages
    return (
      <div aria-hidden className={wrap}>
        <div className="flex h-full items-center gap-2">
          {["Commit", "Test", "Deploy", "Rollback"].map((s, i) => (
            <div key={s} className="flex flex-1 items-center gap-2">
              <Chip className={i === 3 ? "hl-chip--muted" : ""}>{s}</Chip>
              {i < 3 && <span className="hl-flow flex-1" />}
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (kicker === "Conversational AI") {
    // Chat bubbles: AI → human handoff
    return (
      <div aria-hidden className={`${wrap} flex-col !items-start justify-center gap-2`}>
        <span className="hl-bubble self-start">AI assistant</span>
        <span className="hl-bubble hl-bubble--alt self-end">Live transcription…</span>
        <span className="hl-bubble self-start">→ Human agent</span>
      </div>
    );
  }
  if (kicker === "Government scale") {
    // Call-center dashboard mini bars
    return (
      <div aria-hidden className={`${wrap} items-end gap-2 pt-5`}>
        {[38, 62, 48, 80, 56, 92, 70].map((h, i) => (
          <span
            key={i}
            className="hl-bar flex-1"
            style={{ height: `${h}%`, animationDelay: `${i * 0.25}s` }}
          />
        ))}
      </div>
    );
  }
  // Frontend: component blocks
  return (
    <div aria-hidden className={`${wrap} !grid grid-cols-3 gap-2 py-4`}>
      {["Layout", "Components", "State", "Hooks", "Perf", "A11y"].map((s) => (
        <span key={s} className="hl-block">
          {s}
        </span>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Leadership visual (v3): "25+" with two clean orbits carrying role chips
 * from the resume (engineers, designers, QA, department heads …).
 * CSS-only, slow rotation, pauses on card hover. Count-up via <Counter>.
 * ═══════════════════════════════════════════════════════════════════════════ */

/** Role chips orbiting the 25+ stat (resume: "25+ engineers, designers, QA specialists, and department heads"). */
const ROLE_CHIPS: {
  label: string;
  icon: "code" | "server" | "spark" | "check" | "pen" | "cloud" | "kanban";
}[] = [
  { label: "Frontend", icon: "code" },
  { label: "Backend", icon: "server" },
  { label: "AI / ML", icon: "spark" },
  { label: "QA", icon: "check" },
  { label: "Design", icon: "pen" },
  { label: "DevOps", icon: "cloud" },
  { label: "PM", icon: "kanban" },
];

const ICON_PATHS: Record<string, string> = {
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5",
  server: "M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01",
  spark: "M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z",
  check: "M5 12l4 4 10-10",
  pen: "M4 20l4-1 11-11-3-3L5 16z",
  cloud: "M7 18a4 4 0 010-8 5 5 0 019.6-1.5A3.5 3.5 0 0117 18z",
  kanban: "M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z",
};

function RoleIcon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

/**
 * One orbit: an ellipse ring + chips placed around it. The ring group rotates
 * slowly; each chip counter-rotates so its text stays upright.
 */

/**
 * Chip positions around the "25+" (percent of the visual stage). Chosen on a
 * wide ellipse so no chip crosses the number and none is clipped by the card.
 */
const LEAD_SPOTS = [
  { x: 25, y: 17 }, // Frontend  (upper left)
  { x: 75, y: 17 }, // Backend   (upper right)
  { x: 11, y: 50 }, // AI / ML   (left)
  { x: 89, y: 50 }, // QA        (right)
  { x: 25, y: 83 }, // Design    (lower left)
  { x: 75, y: 83 }, // DevOps    (lower right)
  { x: 50, y: 9 }, // PM        (top centre)
];

function LeadershipVisual() {
  return (
    <div
      aria-hidden
      className="lead-visual pointer-events-none relative -mx-7 -mt-7 w-[calc(100%+3.5rem)] overflow-hidden"
    >
      {/* Desktop: one wide, flat elliptical orbit carrying all seven team
          chips AROUND the 25+ (never across it), turning very slowly. */}
      <div className="lead-stage relative hidden h-[21rem] w-full lg:block">
        <div className="absolute top-1/2 left-1/2 h-64 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(165_180_252/0.32),transparent_70%)]" />
        {/* Fixed positions on a wide ellipse around the 25+ (percent of stage). */}
        <svg className="lead-ellipse" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <ellipse cx="50" cy="50" rx="39" ry="37" />
        </svg>
        {ROLE_CHIPS.map((c, i) => {
          const spot = LEAD_SPOTS[i];
          return (
            <span
              key={c.label}
              className="lead-chip lead-chip--placed"
              style={{
                left: `${spot.x}%`,
                top: `${spot.y}%`,
                animationDelay: `${-i * 0.9}s`,
              }}
            >
              <RoleIcon name={c.icon} />
              {c.label}
            </span>
          );
        })}
        <LeadNumber />
      </div>
      {/* Tablet / phone: static, tidy chip rows above and below the number. */}
      <div className="relative flex h-64 flex-col items-center justify-center gap-4 px-4 lg:hidden">
        <div className="absolute top-1/2 left-1/2 h-48 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(165_180_252/0.32),transparent_70%)]" />
        <ul className="relative flex flex-wrap justify-center gap-2">
          {ROLE_CHIPS.slice(0, 4).map((c) => (
            <li key={c.label} className="lead-chip">
              <RoleIcon name={c.icon} />
              {c.label}
            </li>
          ))}
        </ul>
        <div className="relative">
          <LeadNumber />
        </div>
        <ul className="relative flex flex-wrap justify-center gap-2">
          {ROLE_CHIPS.slice(4).map((c) => (
            <li key={c.label} className="lead-chip">
              <RoleIcon name={c.icon} />
              {c.label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Gradient + shimmer "25+" with a count-up. */
function LeadNumber() {
  return (
    <div className="lg:absolute lg:top-1/2 lg:left-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2">
      <span className="lead-number font-display">
        <Counter value={25} suffix="+" />
      </span>
    </div>
  );
}

export default function Highlights() {
  return (
    <section
      id="highlights"
      aria-labelledby="highlights-title"
      className="relative mx-auto max-w-[96rem] scroll-mt-24 px-6 py-24"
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
            {h.size !== "lg" && <HighlightVisual kicker={h.kicker} />}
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
