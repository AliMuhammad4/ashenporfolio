/**
 * MobileArchStack.tsx (v11)
 * ---------------------------------------------------------------------------
 * Phone version (< 768px) of the architecture diagram: a clean, vertical
 * layered-architecture stack that spans the content width. Six light glass
 * layers (Clients → API Gateway → Microservices → AI Layer → Data → AWS Cloud),
 * each the same height, with a tinted icon tile on the left, the layer name and
 * one line of technologies. The layers widen very slightly towards the base,
 * and the AWS Cloud layer is the full-width foundation.
 *
 * Between layers a short centred connector carries a gentle travelling light.
 * Under the base, a thin lifecycle line shows Plan · Build · Test · Release.
 * Plain HTML/CSS (crisp text at any size); no pills or chips.
 *
 * Tablet and desktop (≥ 768px) keep the WebGL scene; this block is hidden there.
 */

type Layer = {
  name: string;
  detail: string;
  accent: string;
  icon: "clients" | "api" | "services" | "ai" | "data" | "cloud";
};

const LAYERS: Layer[] = [
  { name: "Clients", detail: "Web App · Mobile App", accent: "#0EA5E9", icon: "clients" },
  { name: "API Gateway", detail: "REST · Auth & RBAC", accent: "#3B82F6", icon: "api" },
  { name: "Microservices", detail: "Agents · Calls · QA · Reports", accent: "#6366F1", icon: "services" },
  { name: "AI Layer", detail: "LLM · RAG", accent: "#8B5CF6", icon: "ai" },
  { name: "Data", detail: "PostgreSQL · MongoDB · Elasticsearch", accent: "#06B6D4", icon: "data" },
  { name: "AWS Cloud", detail: "EC2 · ECS · Lambda · S3", accent: "#0891B2", icon: "cloud" },
];

const LIFECYCLE = ["Plan", "Build", "Test", "Release"];

function Icon({ kind }: { kind: Layer["icon"] }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (kind) {
    case "clients":
      return (
        <svg {...common}>
          <rect x="2.5" y="4" width="12" height="9" rx="1.5" />
          <path d="M6 16.5h5" />
          <rect x="16.5" y="7.5" width="5" height="12" rx="1.2" />
        </svg>
      );
    case "api":
      return (
        <svg {...common}>
          <path d="M12 3l7.5 4v8L12 19l-7.5-4V7z" />
          <path d="M12 11l7.5-4M12 11v8M12 11L4.5 7" />
        </svg>
      );
    case "services":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "ai":
      return (
        <svg {...common}>
          <path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z" />
          <path d="M18.5 16.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" />
        </svg>
      );
    case "data":
      return (
        <svg {...common}>
          <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
          <path d="M4.5 5.5v6c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-6" />
          <path d="M4.5 11.5v6c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-6" />
        </svg>
      );
    case "cloud":
      return (
        <svg {...common}>
          <path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1-.5 10z" />
        </svg>
      );
  }
}

export default function MobileArchStack({ className = "" }: { className?: string }) {
  return (
    <div
      className={`m-arch ${className}`}
      role="img"
      aria-label="System architecture: Clients, API Gateway, Microservices, AI Layer and Data on an AWS Cloud base, delivered through the Plan, Build, Test, Release lifecycle."
    >
      <ol className="m-arch__layers">
        {LAYERS.map((l, i) => (
          <li
            key={l.name}
            className={["m-arch__layer", i === LAYERS.length - 1 ? "m-arch__layer--base" : ""]
              .join(" ")
              .trim()}
            style={{
              ["--accent" as string]: l.accent,
              ["--i" as string]: i,
              ["--inset" as string]: `${(LAYERS.length - 1 - i) * 5}px`,
            }}
          >
            <span className="m-arch__icon">
              <Icon kind={l.icon} />
            </span>
            <span className="m-arch__text">
              <span className="m-arch__name">{l.name}</span>
              <span className="m-arch__detail">{l.detail}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="m-arch__lifecycle" aria-hidden>
        <span className="m-arch__life-line">
          <span className="m-arch__life-light" />
        </span>
        <ol className="m-arch__life-steps">
          {LIFECYCLE.map((s, i) => (
            <li key={s} style={{ ["--i" as string]: i }}>
              <span className="m-arch__life-dot" />
              {s}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
