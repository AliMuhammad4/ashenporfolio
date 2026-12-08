/**
 * SectionHeading.tsx
 * Consistent section header: eyebrow label, <h2> title (with optional
 * iridescent accent word) and an optional intro paragraph.
 */

/** Props for {@link SectionHeading}. */
export interface SectionHeadingProps {
  /** Small uppercase label above the title, e.g. "02 — Skills". */
  eyebrow: string;
  /** Plain part of the title. */
  title: string;
  /** Optional highlighted word(s) appended in iridescent gradient. */
  accent?: string;
  intro?: string;
  /** id for aria-labelledby on the parent section. */
  id: string;
}

/** Section title block used by every home-page section. */
export default function SectionHeading({ eyebrow, title, accent, intro, id }: SectionHeadingProps) {
  return (
    <div className="mb-12 max-w-2xl" data-reveal>
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h2 id={id} className="font-display text-ink text-3xl font-bold tracking-tight sm:text-5xl">
        {title} {accent && <span className="text-iridescent">{accent}</span>}
      </h2>
      {intro && <p className="text-muted mt-4 text-base leading-relaxed sm:text-lg">{intro}</p>}
    </div>
  );
}
