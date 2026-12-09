"use client";
/**
 * Experience.tsx
 * Scroll-drawn glowing timeline.
 *  - A gradient beam grows down the centre line as you scroll (GSAP ScrollTrigger, scrubbed),
 *    with a glowing "comet" head at its tip.
 *  - Each role's node lights up (data-lit) when the beam reaches it.
 *  - Cards alternate left/right on desktop; single column on mobile.
 *  - Every bullet is real HTML; extra bullets sit in a native <details> (still in the DOM for ATS).
 */

import { useEffect, useRef } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { experience } from "@/data/resume";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";

const VISIBLE_BULLETS = 3; // ← bullets shown before "Show more"

export default function Experience() {
  const root = useRef<HTMLOListElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!root.current || !beam.current) return;
    const nodes = root.current.querySelectorAll<HTMLElement>("[data-node]");

    // Reduced motion: show the full beam and all nodes lit, no animation.
    if (reduced) {
      beam.current.style.height = "100%";
      nodes.forEach((n) => (n.dataset.lit = "true"));
      return;
    }

    const ctx = gsap.context(() => {
      /* Beam grows with scroll progress through the list. */
      gsap.fromTo(
        beam.current,
        { height: "0%" },
        {
          height: "100%",
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 65%", end: "bottom 65%", scrub: 0.6 },
        },
      );
      /* Light each node as the beam passes it (and un-light on scroll back). */
      nodes.forEach((node) =>
        gsap.timeline({
          scrollTrigger: {
            trigger: node,
            start: "top 65%",
            onEnter: () => (node.dataset.lit = "true"),
            onLeaveBack: () => (node.dataset.lit = "false"),
          },
        }),
      );
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="relative mx-auto max-w-[96rem] scroll-mt-24 px-6 py-28"
    >
      <SectionHeading
        id="experience-title"
        index="03"
        eyebrow="Experience"
        title="A decade of"
        accent="shipping & leading."
        intro="From IT intern to co-founder and senior project manager — six roles, one through-line: building products that scale."
      />

      <ol ref={root} className="relative">
        {/* Track (faint) + animated glowing beam */}
        <div
          aria-hidden
          className="absolute top-0 bottom-0 left-4 w-px bg-slate-200 md:left-1/2 md:-translate-x-1/2"
        >
          <div
            ref={beam}
            className="from-electric via-cyan to-violet relative w-full bg-gradient-to-b shadow-[0_0_12px_2px_rgb(59_130_246/0.45)]"
            style={{ height: 0 }}
          >
            {/* Comet head */}
            <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow-[0_0_0_3px_rgb(139_92_246/0.5),0_0_24px_6px_rgb(6_182_212/0.6)]" />
          </div>
        </div>

        {experience.map((job, i) => {
          const left = i % 2 === 0;
          const extra = job.highlights.slice(VISIBLE_BULLETS);
          return (
            <li
              key={job.company}
              className="relative mb-14 pl-12 last:mb-0 md:grid md:grid-cols-2 md:gap-16 md:pl-0"
            >
              {/* Node on the line */}
              <span
                data-node
                data-lit="false"
                aria-hidden
                className="data-[lit=true]:border-electric absolute top-7 left-4 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-slate-300 bg-white transition-all duration-500 data-[lit=true]:scale-125 data-[lit=true]:shadow-[0_0_0_6px_rgb(59_130_246/0.15),0_0_20px_4px_rgb(6_182_212/0.45)] md:left-1/2"
              />

              {/* Date (opposite side on desktop) */}
              <p
                className={`font-display text-electric mb-2 text-sm font-semibold tracking-wide md:mb-0 md:pt-6 ${
                  left ? "md:order-2" : "md:order-1 md:text-right"
                }`}
              >
                <time>{job.start}</time> – <time>{job.end}</time>
              </p>

              {/* Role card */}
              <article
                data-reveal
                className={`glass rounded-3xl p-6 sm:p-7 ${left ? "md:order-1" : "md:order-2"}`}
              >
                <h3 className="font-display text-ink text-xl font-bold">
                  {job.role}
                  <span className="text-iridescent block text-base font-semibold">{job.company}</span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">{job.summary}</p>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-600">
                  {job.highlights.slice(0, VISIBLE_BULLETS).map((h) => (
                    <li key={h} className="flex gap-2.5">
                      <span
                        aria-hidden
                        className="from-electric to-violet mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br"
                      />
                      {h}
                    </li>
                  ))}
                </ul>
                {extra.length > 0 && (
                  <details className="group mt-3" onToggle={() => ScrollTrigger.refresh()}>
                    <summary className="text-electric cursor-pointer list-none text-sm font-semibold hover:underline">
                      <span className="group-open:hidden">Show {extra.length} more</span>
                      <span className="hidden group-open:inline">Show less</span>
                    </summary>
                    <ul className="mt-2 space-y-2 text-sm leading-relaxed text-slate-600">
                      {extra.map((h) => (
                        <li key={h} className="flex gap-2.5">
                          <span
                            aria-hidden
                            className="from-cyan to-violet mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br"
                          />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
