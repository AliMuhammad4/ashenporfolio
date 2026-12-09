/**
 * Highlights.tsx  (v8)
 * Bento grid of key achievements (facts from the resume only).
 *
 *   Leadership (large) ... interactive orbit: 7 disciplines linked to "25+"
 *                          (see ui/LeadershipOrbit.tsx).
 *   Other cards .......... small, tasteful CSS/SVG motion that matches the
 *                          content (RAG flow, CI/CD pipeline, live chat +
 *                          waveform, call-centre dashboard, component grid).
 *
 * Every card is a flex column whose visual absorbs spare height, so there
 * are no empty bands. Labels are plain text (no pills). Cursor spotlight via
 * the shared `.spotlight` class.
 */

import LeadershipOrbit from "@/components/ui/LeadershipOrbit";
import SectionHeading from "@/components/ui/SectionHeading";
import { highlights } from "@/data/resume";

/** Grid spans per bento size (desktop 6-column grid). */
const SPAN: Record<string, string> = {
  lg: "md:col-span-6 lg:col-span-4 lg:row-span-2",
  md: "md:col-span-3 lg:col-span-2",
  sm: "md:col-span-2",
};

/* ── Small per-card visuals ─────────────────────────────────────────────── */
function RagVisual() {
  // Documents → vector retrieval → LLM → answer (dots flow along the paths)
  return (
    <svg viewBox="0 0 320 120" className="hl-svg" aria-hidden>
      {[26, 52, 78].map((y, i) => (
        <g key={y} className="hl-doc" style={{ animationDelay: `${i * 0.4}s` }}>
          <rect x="14" y={y - 11} width="18" height="22" rx="3" />
          <path d={`M18 ${y - 4}h10M18 ${y + 1}h10M18 ${y + 6}h6`} />
        </g>
      ))}
      <path className="hl-path" d="M36 26 C 80 26, 90 52, 130 52" />
      <path className="hl-path" d="M36 52 L 130 52" />
      <path className="hl-path" d="M36 78 C 80 78, 90 52, 130 52" />
      <circle className="hl-node" cx="146" cy="52" r="16" />
      <text className="hl-text" x="146" y="56" textAnchor="middle">
        LLM
      </text>
      <path className="hl-path" d="M162 52 L 206 52" />
      <g className="hl-answer">
        <rect x="212" y="32" width="96" height="40" rx="8" />
        <path className="hl-type" d="M222 46h60" />
        <path className="hl-type hl-type--2" d="M222 58h40" />
      </g>
      <text className="hl-cap" x="23" y="108" textAnchor="middle">
        Docs
      </text>
      <text className="hl-cap" x="146" y="108" textAnchor="middle">
        Retrieve
      </text>
      <text className="hl-cap" x="260" y="108" textAnchor="middle">
        Answer
      </text>
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          r="2.6"
          className="hl-dot"
          style={{
            offsetPath: `path("${["M36 26 C 80 26, 90 52, 130 52", "M36 52 L 130 52", "M36 78 C 80 78, 90 52, 130 52"][i]}")`,
            animationDelay: `${i * 0.55}s`,
          }}
        />
      ))}
      <circle r="2.6" className="hl-dot hl-dot--out" style={{ offsetPath: `path("M162 52 L 206 52")` }} />
    </svg>
  );
}

function PipelineVisual() {
  // Commit → Test → Deploy, a light runs through; Rollback arc stands by.
  const stages = [
    { x: 40, label: "Commit" },
    { x: 140, label: "Test" },
    { x: 240, label: "Deploy" },
  ];
  return (
    <svg viewBox="0 0 280 120" className="hl-svg" aria-hidden>
      <path className="hl-track" d="M40 50 H240" />
      <path className="hl-run" d="M40 50 H240" />
      <path className="hl-rollback" d="M240 62 C 220 98, 60 98, 40 62" />
      {stages.map((s, i) => (
        <g key={s.label}>
          <circle className="hl-stage" cx={s.x} cy="50" r="11" style={{ animationDelay: `${i * 0.9}s` }} />
          <path
            className="hl-check"
            d={`M${s.x - 4} 50 l3 3 l6 -6`}
            style={{ animationDelay: `${i * 0.9}s` }}
          />
          <text className="hl-cap" x={s.x} y="28" textAnchor="middle">
            {s.label}
          </text>
        </g>
      ))}
      <text className="hl-cap hl-cap--muted" x="140" y="114" textAnchor="middle">
        Rollback ready
      </text>
    </svg>
  );
}

function ConversationVisual() {
  return (
    <div className="hl-chat" aria-hidden>
      <p className="hl-line" style={{ animationDelay: "0s" }}>
        AI assistant
      </p>
      <p className="hl-line hl-line--alt" style={{ animationDelay: "0.9s" }}>
        <span className="hl-wave">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.11}s` }} />
          ))}
        </span>
        Live transcription
      </p>
      <p className="hl-line" style={{ animationDelay: "1.8s" }}>
        Handoff to human agent
      </p>
    </div>
  );
}

function DashboardVisual() {
  const bars = [38, 62, 48, 80, 56, 92, 70];
  return (
    <div className="hl-dash" aria-hidden>
      {bars.map((h, i) => (
        <span key={i} className="hl-bar" style={{ height: `${h}%`, animationDelay: `${i * 0.18}s` }} />
      ))}
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="hl-dash__line">
        <path d="M0 30 L16 24 L33 27 L50 14 L66 18 L83 6 L100 10" />
      </svg>
    </div>
  );
}

function ComponentsVisual() {
  return (
    <div className="hl-grid" aria-hidden>
      {["Layout", "Components", "State", "Hooks", "Perf", "A11y"].map((s, i) => (
        <span key={s} className="hl-cell" style={{ animationDelay: `${i * 0.35}s` }}>
          <i />
          {s}
        </span>
      ))}
    </div>
  );
}

const VISUALS: Record<string, () => React.ReactElement> = {
  AI: RagVisual,
  "Cloud & DevOps": PipelineVisual,
  "Conversational AI": ConversationVisual,
  "Government scale": DashboardVisual,
  Frontend: ComponentsVisual,
};

export default function Highlights() {
  return (
    <section
      id="highlights"
      aria-labelledby="highlights-title"
      className="relative mx-auto max-w-[96rem] scroll-mt-24 px-6 py-24"
    >
      <SectionHeading id="highlights-title" eyebrow="Highlights" title="What I bring to" accent="a team." />
      <div className="grid [grid-auto-flow:dense] gap-5 md:grid-cols-6" data-stagger="0.09">
        {highlights.map((h) => {
          const Visual = VISUALS[h.kicker];
          const lg = h.size === "lg";
          return (
            <article
              key={h.title}
              data-reveal
              className={`hl-card glass spotlight group flex flex-col overflow-hidden rounded-3xl ${SPAN[h.size]}`}
            >
              <div
                className={
                  lg ? "relative min-h-[26rem] flex-1 sm:min-h-[22rem]" : "hl-visual relative min-h-32 flex-1"
                }
              >
                {lg ? <LeadershipOrbit /> : Visual && <Visual />}
              </div>
              <div className={`relative ${lg ? "p-8 pt-2 sm:p-10 sm:pt-2" : "p-7 pt-5"}`}>
                <p className="eyebrow mb-3">{h.kicker}</p>
                <h3
                  className={`font-display text-ink font-bold tracking-tight ${lg ? "text-3xl sm:text-4xl" : "text-xl"}`}
                >
                  {h.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{h.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
