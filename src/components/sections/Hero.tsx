/**
 * Hero.tsx
 * Above-the-fold intro: the page's single <h1> (name), the role line
 * (Senior Software Engineer · Solution Architect · Project & Delivery Lead),
 * a supporting line and CTAs — all real HTML text — beside the 3D
 * architecture scene (right half on desktop, above the text on phones).
 */

import HeroCanvasMount from "@/components/three/HeroCanvasMount";
import MobileArchStack from "@/components/three/MobileArchStack";
import MagneticButton from "@/components/ui/MagneticButton";
import { profile } from "@/data/resume";

export default function Hero() {
  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative flex min-h-[100svh] items-center overflow-x-clip"
    >
      {/* Decorative layers: grid + WebGL scene */}
      <div aria-hidden className="grid-backdrop absolute inset-0" />
      <HeroCanvasMount />

      <div className="hero-copy-wrap relative mx-auto w-full max-w-[96rem] px-6 pt-[34vh] pb-20 lg:pt-28">
        <div data-hero-copy className="max-w-3xl lg:max-w-[50%]">
          {/* Location / experience: a plain eyebrow line (no badge or pill). */}
          <p
            data-reveal
            className="mb-6 flex items-center gap-3 text-sm font-medium tracking-wide text-slate-600"
          >
            <span aria-hidden className="from-electric to-cyan h-px w-8 bg-gradient-to-r" />
            {profile.location} · 10 years of experience
          </p>

          {/* Cinematic masked reveal: the name rises out of a clipping box. */}
          <h1 className="font-display text-ink overflow-hidden pb-2 text-[3.25rem] leading-[1.0] font-bold tracking-[-0.04em] sm:text-7xl lg:text-[clamp(3.6rem,5.4vw,5.5rem)]">
            <span className="block" data-reveal="mask">
              Syed Ahsan <span className="text-iridescent">Ali</span>
            </span>
          </h1>

          {/* Role line: the three hats (all resume-backed) + one supporting line. */}
          <p
            data-reveal
            data-reveal-delay="0.1"
            className="hero-roles font-display text-ink mt-6 text-lg font-semibold tracking-tight sm:text-xl lg:text-[1.35rem]"
          >
            {profile.roleLine.split(" · ").map((r, i) => (
              <span key={r} className="whitespace-nowrap">
                <span className={i === 1 ? "text-iridescent" : undefined}>{r}</span>
                {/* Visual slash; a real "·" separator stays for screen readers / ATS. */}
                {i < 2 && (
                  <>
                    <span aria-hidden className="hero-roles__sep">
                      /
                    </span>
                    <span className="sr-only"> · </span>
                  </>
                )}
              </span>
            ))}
          </p>

          <p
            data-reveal
            data-reveal-delay="0.2"
            className="mt-5 max-w-[56ch] text-base leading-relaxed text-slate-600 sm:text-lg"
          >
            {profile.roleSupport}
          </p>

          {/* Calls to action */}
          <div
            data-reveal
            data-reveal-delay="0.3"
            className="hero-ctas mt-9 flex flex-wrap items-center gap-3"
          >
            <MagneticButton>
              <a href="#projects" className="btn-primary">
                View Projects <span aria-hidden>→</span>
              </a>
            </MagneticButton>
            <MagneticButton>
              <a href={profile.resumePdf} download className="btn-secondary">
                Download Resume <span aria-hidden>↓</span>
              </a>
            </MagneticButton>
            <a href="#contact" className="btn-link">
              Contact me
            </a>
          </div>

          {/* Phones: layered architecture diagram below the CTAs (the WebGL scene is hidden there). */}
          <div className="m-arch-hero md:hidden">
            <MobileArchStack />
          </div>
        </div>
      </div>
    </section>
  );
}
