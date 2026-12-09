/**
 * TechIcon.tsx
 * A technology item (plain text, v3.1): brand logo (simple-icons, inline SVG) + label.
 * Falls back to a gradient monogram when no logo exists for that technology.
 */

import { techIconFor } from "@/lib/techIcons";

/** Props for {@link TechIcon}. */
export interface TechIconProps {
  label: string;
  className?: string;
}

/** Logo + label (no pill/border/fill) used in skills and project cards. */
export default function TechIcon({ label, className = "" }: TechIconProps) {
  const icon = techIconFor(label);
  // Some brand colours (Express, Angular) are near-black — fine on white.
  const color = icon ? `#${icon.hex}` : undefined;

  return (
    <span className={`chip gap-1.5 ${className}`}>
      {icon ? (
        <svg
          viewBox="0 0 24 24"
          width="13"
          height="13"
          aria-hidden
          fill={color}
          className="shrink-0 opacity-90"
        >
          <path d={icon.path} />
        </svg>
      ) : (
        <span
          aria-hidden
          className="from-electric via-cyan to-violet grid h-3.5 w-3.5 shrink-0 place-items-center rounded-[4px] bg-gradient-to-br text-[8px] font-bold text-white"
        >
          {label.trim()[0]?.toUpperCase()}
        </span>
      )}
      {label}
    </span>
  );
}
