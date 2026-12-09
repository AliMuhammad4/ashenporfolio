/**
 * Footer.tsx  (v8)
 * Slim, premium footer: monogram + one-line positioning, quick links and
 * direct contact, then a hairline and the copyright row. No giant watermark.
 * (Year comes from `lastUpdated` in resume.ts so the page stays fully static.)
 */

import Link from "next/link";
import { lastUpdated, profile } from "@/data/resume";
import { navItems } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="relative mt-6">
      <div className="mx-auto max-w-[96rem] px-6">
        <div className="footer-rule" aria-hidden />
        <div className="flex flex-col gap-8 py-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <span className="from-electric via-cyan to-violet font-display grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br text-sm font-bold text-white shadow-[var(--shadow-glow)]">
              SA
            </span>
            <div>
              <p className="font-display text-ink text-sm font-semibold">{profile.name}</p>
              <p className="text-muted text-xs">Solution Architect · Project &amp; Delivery Lead</p>
            </div>
          </div>
          <nav aria-label="Footer">
            <ul className="text-muted flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              {navItems.map((n) => (
                <li key={n.id}>
                  <a className="footer-link" href={`/#${n.id}`}>
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <Link className="footer-link" href="/resume">
                  Resume
                </Link>
              </li>
            </ul>
          </nav>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <a className="footer-link text-ink font-medium" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <a
              className="footer-link text-ink font-medium"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn ↗<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
        <div className="text-muted flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 py-6 text-xs sm:flex-row">
          <p>
            © {lastUpdated.slice(0, 4)} {profile.name} · {profile.location}
          </p>
          <a href="#top" className="footer-link text-ink font-semibold">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
