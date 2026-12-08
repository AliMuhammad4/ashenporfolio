/**
 * TechMarquee.tsx  (v3)
 * Prominent two-row "skills carousel" placed directly below the hero.
 *  - Row 1 scrolls left, row 2 scrolls right (opposite directions).
 *  - Large glass logo chips; on hover a chip lifts, glows and shows the brand
 *    colour; both rows pause while hovered.
 *  - Edge fade mask for a smooth infinite loop.
 * Accessibility: the real list of technologies is rendered once in row 1; the
 * duplicates needed for the seamless loop are aria-hidden. Reduced motion
 * stops the scrolling (globals.css).
 */

import TechIcon from "@/components/ui/TechIcon";
import { sphereSkills } from "@/data/resume";

/** One scrolling row. `reverse` flips the direction. */
function Row({ items, reverse = false, label }: { items: string[]; reverse?: boolean; label?: string }) {
  return (
    <div className={`marquee-track flex w-max gap-4 ${reverse ? "marquee-track--reverse" : ""}`}>
      {[0, 1].map((copy) => (
        <ul
          key={copy}
          className="flex gap-4"
          aria-label={copy === 0 ? label : undefined}
          aria-hidden={copy === 1 ? true : undefined}
        >
          {items.map((s) => (
            <li key={`${copy}-${s}`}>
              <TechIcon label={s} className="tech-chip-lg" />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

export default function TechMarquee() {
  const half = Math.ceil(sphereSkills.length / 2);
  const rowA = sphereSkills.slice(0, half);
  const rowB = sphereSkills.slice(half);
  return (
    <section aria-label="Technologies I work with" className="relative py-10 sm:py-14">
      <div className="mx-auto mb-7 flex max-w-[96rem] items-center justify-center gap-4 px-6">
        <span aria-hidden className="to-electric/50 h-px w-16 bg-gradient-to-r from-transparent sm:w-28" />
        <p className="eyebrow text-center">Technologies &amp; tools I build with</p>
        <span aria-hidden className="from-violet/50 h-px w-16 bg-gradient-to-r to-transparent sm:w-28" />
      </div>
      <div className="marquee relative flex flex-col gap-4 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] py-2">
        <Row items={rowA} label="Technologies" />
        <Row items={rowB} reverse />
      </div>
    </section>
  );
}
