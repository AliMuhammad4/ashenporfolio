/**
 * Hero.tsx
 * Above-the-fold intro: the page's single <h1> (name), title, tagline, CTAs and
 * quick facts — all real HTML text — layered over the 3D glass-knot scene.
 */

import HeroCanvasMount from "@/components/three/HeroCanvasMount";
import MagneticButton from "@/components/ui/MagneticButton";
import { profile } from "@/data/resume";

export default function Hero() {
  const [primary, ...rest] = profile.title.split(" | ");

  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative flex min-h-[100svh] items-center overflow-x-clip"
    >
      {/* Decorative layers: grid + WebGL scene */}
      <div aria-hidden className="grid-backdrop absolute inset-0" />
      <HeroCanvasMount />

      <div className="relative mx-auto w-full max-w-[96rem] px-6 pt-[34vh] pb-20 lg:pt-28">
        <div className="max-w-3xl">
          {/* Availability / location pill */}
          <p
            data-reveal
            className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-slate-700"
          >
            <span className="relative flex h-2 w-2">
              <span className="bg-cyan absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" />
              <span className="bg-cyan relative inline-flex h-2 w-2 rounded-full" />
            </span>
            {profile.location} · 10 years of experience
          </p>

          {/* Cinematic masked reveal: the name rises out of a clipping box. */}
          <h1 className="font-display text-ink overflow-hidden pb-2 text-[3.25rem] leading-[1.0] font-bold tracking-[-0.04em] sm:text-7xl lg:text-[5.25rem]">
            <span className="block" data-reveal="mask">
              Syed Ahsan <span className="text-iridescent">Ali</span>
            </span>
          </h1>

          {/* Title, split into a lead role + supporting roles */}
          <p
            data-reveal
            data-reveal-delay="0.1"
            className="font-display text-ink mt-5 text-xl font-semibold sm:text-2xl"
          >
            {primary}
            <span className="text-muted mt-1 block text-base font-medium sm:text-lg">{rest.join(" · ")}</span>
          </p>

          <p
            data-reveal
            data-reveal-delay="0.2"
            className="mt-6 max-w-[60ch] text-lg leading-relaxed text-slate-600"
          >
            {profile.tagline}
          </p>

          {/* Calls to action */}
          <div data-reveal data-reveal-delay="0.3" className="mt-9 flex flex-wrap items-center gap-3">
            <MagneticButton>
              <a href="#projects" className="btn-primary">
                View Projects <span aria-hidden>→</span>
              </a>
            </MagneticButton>
            <MagneticButton>
              <a href={profile.resumePdf} download className="btn-primary">
                Download Resume <span aria-hidden>↓</span>
              </a>
            </MagneticButton>
            <MagneticButton>
              <a href="#contact" className="btn-ghost">
                Contact Me
              </a>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div
        aria-hidden
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-widest text-slate-400 uppercase sm:flex"
      >
        Scroll
        <span className="from-electric h-10 w-px animate-pulse bg-gradient-to-b to-transparent" />
      </div>
    </section>
  );
}
