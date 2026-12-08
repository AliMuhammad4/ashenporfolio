/**
 * TechMarquee.tsx
 * Infinite horizontal strip of technology logos (from simple-icons) that
 * scrolls slowly; pauses on hover. Decorative duplicate is aria-hidden; the
 * real list is readable by screen readers / ATS once.
 */

import TechIcon from "@/components/ui/TechIcon";
import { sphereSkills } from "@/data/resume";

export default function TechMarquee() {
  const items = sphereSkills;
  return (
    <div className="marquee relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)] py-6">
      <div className="marquee-track flex w-max gap-3">
        <ul className="flex gap-3" aria-label="Technologies">
          {items.map((s) => (
            <li key={s}>
              <TechIcon label={s} className="!px-4 !py-2 !text-sm" />
            </li>
          ))}
        </ul>
        <ul className="flex gap-3" aria-hidden>
          {items.map((s) => (
            <li key={`dup-${s}`}>
              <TechIcon label={s} className="!px-4 !py-2 !text-sm" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
