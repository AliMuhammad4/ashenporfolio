/**
 * ProjectVisuals.tsx
 * One UNIQUE, domain-relevant animated illustration per project (SVG + CSS
 * keyframes, light theme). Each has its own accent colour (`ACCENT`).
 * Animations only run on the active card (see `.project-card[data-active]`
 * rules in globals.css → "Projects carousel").
 *
 *   PITB call centre ....... call waveform routed to agent desks
 *   ITCurves ride booking .. map route with a moving car and multi-leg stops
 *   FlexAgents RAG ......... documents flow into a vector index → chat answer
 *   SalesKik CRM ........... pipeline cards moving Lead → Qualified → Won
 *   ITBoost ................ dashboard bars + trend line (+ offline badge)
 *   Aptree LMS ............. course modules with progress bars + ring
 *   CyGov .................. shield with a security scan sweep
 */

/** Accent colour per project (index-aligned with `projects` in resume.ts). */
export const ACCENT = ["#6366F1", "#14B8A6", "#8B5CF6", "#EC4899", "#3B82F6", "#10B981", "#0EA5E9"];

const VB = "0 0 400 300";

function CallRouting() {
  const agents = [70, 150, 230];
  return (
    <svg viewBox={VB} className="pv-svg">
      <g className="pv-center" style={{ ["--cx" as string]: "-3px", ["--cy" as string]: "-10px" }}>
        {/* Incoming call waveform */}
        <g className="pv-wave" transform="translate(30 150)">
          {Array.from({ length: 14 }, (_, i) => (
            <rect
              key={i}
              x={i * 7}
              y={-20}
              width="3.5"
              height="40"
              rx="1.75"
              style={{ animationDelay: `${i * 0.07}s` }}
            />
          ))}
        </g>
        <circle className="pv-hub" cx="170" cy="150" r="20" />
        <path className="pv-ico" d="M163 146c2 5 5 8 10 10l3-3 5 2v5c-10 1-21-10-20-20h5l2 5z" />
        {agents.map((y, i) => (
          <g key={y}>
            <path className="pv-route" d={`M190 150 C 240 150, 250 ${y}, 300 ${y}`} />
            <circle
              className="pv-packet"
              r="4"
              style={{
                offsetPath: `path("M190 150 C 240 150, 250 ${y}, 300 ${y}")`,
                animationDelay: `${i * 1.1}s`,
              }}
            />
            <g className="pv-agent" style={{ animationDelay: `${i * 1.1 + 0.9}s` }}>
              <rect x="306" y={y - 16} width="70" height="32" rx="8" />
              <circle cx="322" cy={y} r="6" />
              <rect x="334" y={y - 5} width="32" height="4" rx="2" />
              <rect x="334" y={y + 3} width="22" height="4" rx="2" />
            </g>
          </g>
        ))}
        <text className="pv-cap" x="64" y="200" textAnchor="middle">
          Live call
        </text>
        <text className="pv-cap" x="341" y="262" textAnchor="middle">
          Agents
        </text>
      </g>
    </svg>
  );
}

function RideRoute() {
  const route = "M50 240 C 90 240, 100 170, 150 170 S 220 200, 250 140 S 320 60, 350 70";
  return (
    <svg viewBox={VB} className="pv-svg">
      <g className="pv-center" style={{ ["--cx" as string]: "-2px", ["--cy" as string]: "0px" }}>
        {/* Street grid */}
        <g className="pv-streets">
          {[60, 120, 180, 240].map((y) => (
            <path key={`h${y}`} d={`M20 ${y} H380`} />
          ))}
          {[80, 160, 240, 320].map((x) => (
            <path key={`v${x}`} d={`M${x} 20 V280`} />
          ))}
        </g>
        <path className="pv-road" d={route} />
        <path className="pv-road-live" d={route} />
        {[
          [50, 240, "Pickup"],
          [250, 140, "Stop"],
          [350, 70, "Drop-off"],
        ].map(([x, y, l]) => (
          <g key={String(l)} className="pv-pin">
            <circle cx={Number(x)} cy={Number(y)} r="8" />
            <circle cx={Number(x)} cy={Number(y)} r="3" className="pv-pin__core" />
            <text className="pv-cap" x={Number(x)} y={Number(y) + 26} textAnchor="middle">
              {l}
            </text>
          </g>
        ))}
        <g className="pv-car" style={{ offsetPath: `path("${route}")` }}>
          <rect x="-11" y="-7" width="22" height="14" rx="5" />
          <rect x="1" y="-5" width="6" height="10" rx="2" className="pv-car__glass" />
        </g>
      </g>
    </svg>
  );
}

function RagIndex() {
  return (
    <svg viewBox={VB} className="pv-svg">
      <g className="pv-center" style={{ ["--cx" as string]: "-6px", ["--cy" as string]: "-13px" }}>
        {[0, 1, 2].map((i) => (
          <g key={i} className="pv-doc" style={{ animationDelay: `${i * 0.8}s` }}>
            <rect x="30" y={60 + i * 62} width="44" height="54" rx="6" />
            <path d={`M40 ${76 + i * 62}h24M40 ${86 + i * 62}h24M40 ${96 + i * 62}h16`} />
          </g>
        ))}
        {/* Vector index: dot matrix that lights up as chunks arrive */}
        <g transform="translate(140 80)">
          {Array.from({ length: 30 }, (_, k) => (
            <circle
              key={k}
              className="pv-vec"
              cx={(k % 6) * 18}
              cy={Math.floor(k / 6) * 30}
              r="4"
              style={{ animationDelay: `${((k * 7) % 30) * 0.08}s` }}
            />
          ))}
        </g>
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            r="3.5"
            className="pv-packet"
            style={{
              offsetPath: `path("M78 ${87 + i * 62} C 110 ${87 + i * 62}, 110 140, 140 140")`,
              animationDelay: `${i * 0.8}s`,
            }}
          />
        ))}
        <path className="pv-route" d="M240 140 H268" />
        <g className="pv-chat">
          <rect x="272" y="96" width="110" height="88" rx="12" />
          <rect className="pv-type" x="286" y="114" width="82" height="7" rx="3.5" />
          <rect className="pv-type pv-type--2" x="286" y="130" width="64" height="7" rx="3.5" />
          <rect className="pv-type pv-type--3" x="286" y="146" width="74" height="7" rx="3.5" />
        </g>
        <text className="pv-cap" x="52" y="262" textAnchor="middle">
          Docs
        </text>
        <text className="pv-cap" x="185" y="262" textAnchor="middle">
          Vector index
        </text>
        <text className="pv-cap" x="327" y="210" textAnchor="middle">
          Answer
        </text>
      </g>
    </svg>
  );
}

function Pipeline() {
  const cols = [
    { x: 30, l: "Lead" },
    { x: 150, l: "Qualified" },
    { x: 270, l: "Won" },
  ];
  return (
    <svg viewBox={VB} className="pv-svg">
      <g className="pv-center" style={{ ["--cx" as string]: "0px", ["--cy" as string]: "5px" }}>
        {cols.map((c) => (
          <g key={c.l}>
            <rect className="pv-col" x={c.x} y="50" width="100" height="210" rx="12" />
            <text className="pv-cap" x={c.x + 50} y="40" textAnchor="middle">
              {c.l}
            </text>
          </g>
        ))}
        {/* Static cards */}
        {[
          [40, 66],
          [40, 112],
          [160, 112],
          [280, 158],
          [280, 204],
        ].map(([x, y], i) => (
          <g key={i} className="pv-card">
            <rect x={x} y={y} width="80" height="36" rx="7" />
            <rect x={x + 10} y={y + 10} width="40" height="5" rx="2.5" className="pv-card__line" />
            <rect x={x + 10} y={y + 21} width="26" height="5" rx="2.5" className="pv-card__line" />
          </g>
        ))}
        {/* Moving card: Lead → Qualified → Won */}
        <g className="pv-card pv-card--move">
          <rect x="40" y="158" width="80" height="36" rx="7" />
          <rect x="50" y="168" width="40" height="5" rx="2.5" className="pv-card__line" />
          <rect x="50" y="179" width="26" height="5" rx="2.5" className="pv-card__line" />
        </g>
      </g>
    </svg>
  );
}

function Dashboard() {
  const bars = [90, 130, 110, 170, 140, 200, 180];
  return (
    <svg viewBox={VB} className="pv-svg">
      <g className="pv-center" style={{ ["--cx" as string]: "0px", ["--cy" as string]: "0px" }}>
        <rect className="pv-panel" x="24" y="30" width="352" height="240" rx="14" />
        <rect className="pv-card__line" x="44" y="50" width="90" height="7" rx="3.5" />
        <g className="pv-offline">
          <circle cx="340" cy="54" r="5" />
          <text className="pv-cap" x="328" y="58" textAnchor="end">
            Offline ready
          </text>
        </g>
        {bars.map((h, i) => (
          <rect
            key={i}
            className="pv-bar"
            x={52 + i * 44}
            y={250 - h * 0.8}
            width="24"
            height={h * 0.8}
            rx="5"
            style={{ animationDelay: `${i * 0.12}s` }}
          />
        ))}
        <path className="pv-line" d="M64 200 L108 176 L152 186 L196 140 L240 156 L284 104 L328 116" />
        {[
          [64, 200],
          [196, 140],
          [284, 104],
        ].map(([x, y]) => (
          <circle key={x} className="pv-line__dot" cx={x} cy={y} r="4" />
        ))}
      </g>
    </svg>
  );
}

function CourseProgress() {
  const mods = [
    { l: "Course modules", p: 1 },
    { l: "Virtual classroom", p: 0.72 },
    { l: "Assessments", p: 0.45 },
  ];
  const C = 2 * Math.PI * 46;
  return (
    <svg viewBox={VB} className="pv-svg">
      <g className="pv-center" style={{ ["--cx" as string]: "4px", ["--cy" as string]: "14px" }}>
        {mods.map((m, i) => (
          <g key={m.l} transform={`translate(30 ${70 + i * 62})`}>
            <text className="pv-cap pv-cap--left" x="0" y="0">
              {m.l}
            </text>
            <rect className="pv-track" x="0" y="12" width="200" height="8" rx="4" />
            <rect
              className="pv-fill"
              x="0"
              y="12"
              width={200 * m.p}
              height="8"
              rx="4"
              style={{ animationDelay: `${i * 0.35}s` }}
            />
          </g>
        ))}
        <g transform="translate(315 150)">
          <circle className="pv-ring-track" r="46" />
          <circle className="pv-ring" r="46" strokeDasharray={C} style={{ ["--c" as string]: C }} />
          <path className="pv-ring-check" d="M-14 0 l9 9 l19 -19" />
        </g>
      </g>
    </svg>
  );
}

function SecurityScan() {
  return (
    <svg viewBox={VB} className="pv-svg">
      <g className="pv-center" style={{ ["--cx" as string]: "8px", ["--cy" as string]: "4px" }}>
        <defs>
          <clipPath id="pv-shield-clip">
            <path d="M200 40 L290 75 V150 C290 210 250 245 200 262 C150 245 110 210 110 150 V75 Z" />
          </clipPath>
        </defs>
        <path
          className="pv-shield"
          d="M200 40 L290 75 V150 C290 210 250 245 200 262 C150 245 110 210 110 150 V75 Z"
        />
        <g clipPath="url(#pv-shield-clip)">
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} className="pv-scanline" d={`M110 ${70 + i * 22} H290`} />
          ))}
          <rect className="pv-sweep" x="100" y="30" width="200" height="34" />
        </g>
        <path className="pv-check" d="M170 150 l22 22 l40 -44" />
        {[
          [60, 90, "Forms"],
          [60, 210, "Dashboards"],
          [340, 90, "Reports"],
          [340, 210, "APIs"],
        ].map(([x, y, l], i) => (
          <g key={String(l)} className="pv-node" style={{ animationDelay: `${i * 0.5}s` }}>
            <circle cx={Number(x)} cy={Number(y)} r="6" />
            <text className="pv-cap" x={Number(x)} y={Number(y) + 24} textAnchor="middle">
              {l}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

const VISUALS = [CallRouting, RideRoute, RagIndex, Pipeline, Dashboard, CourseProgress, SecurityScan];

/** Renders the illustration for project `index`. */
export default function ProjectVisual({ index }: { index: number }) {
  const V = VISUALS[index % VISUALS.length];
  return <V />;
}
