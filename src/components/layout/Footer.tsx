/**
 * Footer.tsx
 * Simple footer with name, contact links and a link to the plain-text resume.
 * (Year comes from `lastUpdated` in resume.ts so the page stays fully static.)
 */

import Link from "next/link";
import { lastUpdated, profile } from "@/data/resume";

export default function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-6 pt-10 pb-12">
      <div className="text-muted flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 text-sm sm:flex-row">
        <p>
          © {lastUpdated.slice(0, 4)} {profile.name} · {profile.location}
        </p>
        <ul className="flex items-center gap-5">
          <li>
            <a className="hover:text-electric" href={`mailto:${profile.email}`}>
              Email
            </a>
          </li>
          <li>
            <a
              className="hover:text-electric"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          </li>
          <li>
            <Link className="hover:text-electric" href="/resume">
              Resume
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
