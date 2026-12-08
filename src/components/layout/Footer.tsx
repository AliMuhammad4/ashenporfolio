/**
 * Footer.tsx
 * Refined footer: a glowing call-to-action band ("Let's build…"), a giant
 * outlined name watermark, quick links and contact details.
 * (Year comes from `lastUpdated` in resume.ts so the page stays fully static.)
 */

import Link from "next/link";
import { lastUpdated, profile } from "@/data/resume";
import { navItems } from "@/lib/site";
import MagneticButton from "@/components/ui/MagneticButton";

export default function Footer() {
  return (
    <footer className="relative mt-10 overflow-hidden">
      {/* CTA band */}
      <div className="mx-auto max-w-[96rem] px-6">
        <div className="glass gradient-border relative overflow-hidden rounded-[2rem] px-7 py-12 text-center sm:px-12 sm:py-16">
          <div
            aria-hidden
            className="from-electric/25 via-cyan/20 to-violet/25 absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-gradient-to-r blur-3xl"
          />
          <p className="eyebrow relative" data-reveal>
            Available for senior & lead roles
          </p>
          <p
            className="font-display text-ink relative mt-4 text-3xl font-bold tracking-tight sm:text-5xl"
            data-reveal
          >
            Have a project in mind? <span className="text-iridescent">Let&apos;s talk.</span>
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3" data-reveal>
            <MagneticButton>
              <a href={`mailto:${profile.email}`} className="btn-primary">
                {profile.email}
              </a>
            </MagneticButton>
            <MagneticButton>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="glass btn-ghost"
              >
                LinkedIn ↗
              </a>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Giant watermark name */}
      <div aria-hidden className="pointer-events-none mt-16 select-none">
        <p className="font-display from-electric/25 via-violet/15 bg-gradient-to-b to-transparent bg-clip-text text-center text-[17vw] leading-[0.8] font-bold tracking-tighter text-transparent">
          AHSAN ALI
        </p>
      </div>

      <div className="mx-auto max-w-[96rem] px-6 pb-10">
        <div className="text-muted flex flex-col items-center justify-between gap-5 border-t border-slate-200 pt-8 text-sm md:flex-row">
          <p>
            © {lastUpdated.slice(0, 4)} {profile.name} · {profile.location}
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {navItems.map((n) => (
              <li key={n.id}>
                <a className="hover:text-electric transition-colors" href={`/#${n.id}`}>
                  {n.label}
                </a>
              </li>
            ))}
            <li>
              <Link className="hover:text-electric transition-colors" href="/resume">
                Resume
              </Link>
            </li>
          </ul>
          <a
            href="#top"
            className="glass text-ink hover:text-electric rounded-full px-4 py-2 text-xs font-semibold transition-colors"
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
