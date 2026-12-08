/**
 * Education.tsx
 * Education entries as glass cards.
 */

import SectionHeading from "@/components/ui/SectionHeading";
import { education } from "@/data/resume";

export default function Education() {
  return (
    <section
      id="education"
      aria-labelledby="education-title"
      className="relative mx-auto max-w-[96rem] scroll-mt-24 px-6 py-24"
    >
      <SectionHeading
        id="education-title"
        index="05"
        eyebrow="Education"
        title="Foundations in"
        accent="computer science."
      />
      <ul className="grid gap-6">
        {education.map((e) => (
          <li
            key={e.degree}
            data-reveal
            className="glass flex flex-col gap-4 rounded-3xl p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9"
          >
            <div className="flex items-center gap-5">
              <span
                aria-hidden
                className="from-electric via-cyan to-violet grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-2xl text-white shadow-[var(--shadow-glow)]"
              >
                🎓
              </span>
              <div>
                <h3 className="font-display text-ink text-xl font-bold">{e.degree}</h3>
                <p className="mt-1 text-slate-600">{e.school}</p>
              </div>
            </div>
            <p className="font-display text-electric font-semibold">
              <time>{e.start}</time> – <time>{e.end}</time>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
