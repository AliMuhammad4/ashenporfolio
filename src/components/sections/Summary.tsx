/**
 * Summary.tsx
 * Professional summary + animated stat counters.
 */

import Counter from "@/components/ui/Counter";
import SectionHeading from "@/components/ui/SectionHeading";
import { stats, summary } from "@/data/resume";

export default function Summary() {
  return (
    <section
      id="summary"
      aria-labelledby="summary-title"
      className="relative mx-auto max-w-[96rem] scroll-mt-24 px-6 py-28"
    >
      <SectionHeading
        id="summary-title"
        index="01"
        eyebrow="Summary"
        title="Engineering leadership,"
        accent="end to end."
      />

      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div data-reveal className="glass rounded-3xl p-8 sm:p-10">
          <p className="text-lg leading-relaxed text-slate-700">{summary}</p>
        </div>

        {/* Stat counters */}
        <dl className="grid grid-cols-2 gap-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              data-reveal
              data-reveal-delay={String(i * 0.08)}
              className="glass group flex flex-col justify-between rounded-3xl p-6 transition-transform duration-500 hover:-translate-y-1"
            >
              <dt className="text-muted order-2 mt-3 text-sm leading-snug">{s.label}</dt>
              <dd className="font-display text-ink order-1 text-4xl font-bold sm:text-5xl">
                <span className="text-iridescent">
                  <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
