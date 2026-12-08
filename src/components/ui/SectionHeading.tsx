/**
 * SectionHeading.tsx
 * Consistent section header: a numbered eyebrow with an orbit-dot motif, a large
 * <h2> that rises out of a clipping mask (cinematic reveal), and an optional intro.
 */

/** Props for {@link SectionHeading}. */
export interface SectionHeadingProps {
  /** Two-digit section number, e.g. "02". */
  index?: string;
  /** Small uppercase label, e.g. "Skills". */
  eyebrow: string;
  /** Plain part of the title. */
  title: string;
  /** Optional highlighted word(s) in iridescent gradient. */
  accent?: string;
  intro?: string;
  /** id for aria-labelledby on the parent section. */
  id: string;
}

/** Section title block used by every home-page section. */
export default function SectionHeading({ index, eyebrow, title, accent, intro, id }: SectionHeadingProps) {
  return (
    <div className="mb-14 max-w-5xl md:mb-16">
      <p className="eyebrow mb-4 flex items-center gap-3" data-reveal>
        {index && <span className="text-slate-400">{index}</span>}
        <span aria-hidden className="from-electric to-violet relative h-px w-10 bg-gradient-to-r">
          <span className="bg-violet absolute -top-[3px] right-0 h-[7px] w-[7px] rounded-full shadow-[0_0_8px_rgb(139_92_246/0.8)]" />
        </span>
        {eyebrow}
      </p>
      {/* Clipping mask: the inner span slides up from below. */}
      <h2
        id={id}
        className="font-display text-ink overflow-hidden pb-2 text-[2.25rem] leading-[1.05] font-bold tracking-[-0.03em] sm:text-5xl md:text-6xl"
      >
        <span className="block" data-reveal="mask">
          {title} {accent && <span className="text-iridescent">{accent}</span>}
        </span>
      </h2>
      {intro && (
        <p data-reveal className="text-muted mt-5 max-w-[68ch] text-base leading-relaxed sm:text-lg">
          {intro}
        </p>
      )}
    </div>
  );
}
