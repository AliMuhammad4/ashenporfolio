/**
 * resume/page.tsx
 * Plain, single-column, text-only resume (no animation, no WebGL) for ATS
 * parsers, recruiters and printing. Generated from the same data file.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { education, experience, leadSkills, profile, projects, skillGroups, summary } from "@/data/resume";

export const metadata: Metadata = {
  title: "Resume",
  description: `Plain-text resume of ${profile.name}, ${profile.title}.`,
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return (
    <main
      id="main"
      className="text-ink mx-auto max-w-3xl bg-white px-6 py-14 sm:my-10 sm:rounded-3xl sm:px-12 sm:shadow-xl sm:shadow-slate-200/60"
    >
      {/* Toolbar (hidden when printing) */}
      <nav className="no-print mb-10 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link href="/" className="text-electric font-semibold hover:underline">
          ← Back to portfolio
        </Link>
        <a href={profile.resumePdf} download className="btn-primary !py-2">
          Download PDF
        </a>
      </nav>

      {/* Header */}
      <header>
        <h1 className="font-display text-4xl font-bold">{profile.name}</h1>
        <p className="mt-2 text-lg font-medium">{profile.title}</p>
        <p className="text-muted mt-2 text-sm">
          {profile.location} | <a href={`tel:+${profile.phoneDigits}`}>{profile.phone}</a> |{" "}
          <a href={`mailto:${profile.email}`}>{profile.email}</a> |{" "}
          <a href={profile.linkedin}>LinkedIn: {profile.linkedin}</a>
        </p>
      </header>

      <section className="mt-10">
        <h2 className="font-display border-b border-slate-200 pb-1 text-lg font-bold tracking-wide uppercase">
          Summary
        </h2>
        <p className="mt-3 leading-relaxed">{summary}</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display border-b border-slate-200 pb-1 text-lg font-bold tracking-wide uppercase">
          Skills
        </h2>
        {leadSkills.map((l) => (
          <div key={l.title} className="mt-3">
            <h3 className="font-semibold">{l.title}</h3>
            <p className="text-sm leading-relaxed">{l.skills.join(", ")}</p>
          </div>
        ))}
        {skillGroups
          .filter((g) => !leadSkills.some((l) => l.title === g.title))
          .map((g) => (
            <div key={g.title} className="mt-3">
              <h3 className="font-semibold">{g.title}</h3>
              <p className="text-sm leading-relaxed">{g.skills.join(", ")}</p>
            </div>
          ))}
      </section>

      <section className="mt-8">
        <h2 className="font-display border-b border-slate-200 pb-1 text-lg font-bold tracking-wide uppercase">
          Experience
        </h2>
        {experience.map((job) => (
          <article key={job.company} className="mt-5">
            <h3 className="font-semibold">
              {job.company} — {job.role}
            </h3>
            <p className="text-muted text-sm">
              {job.start} – {job.end}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
              {job.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="font-display border-b border-slate-200 pb-1 text-lg font-bold tracking-wide uppercase">
          Projects
        </h2>
        {projects.map((p) => (
          <article key={p.name} className="mt-5">
            <h3 className="font-semibold">
              {p.name}
              {p.url && <> – {p.url}</>}
            </h3>
            {p.role && <p className="text-muted text-sm">{p.role}</p>}
            <p className="mt-1 text-sm leading-relaxed">{p.description}</p>
            <p className="mt-1 text-sm">
              <strong>Tech:</strong> {p.tech.join(", ")}
            </p>
            <p className="text-sm">
              <strong>Platforms:</strong> {p.platforms}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="font-display border-b border-slate-200 pb-1 text-lg font-bold tracking-wide uppercase">
          Education
        </h2>
        {education.map((e) => (
          <p key={e.degree} className="mt-3">
            <strong>{e.degree}</strong> — {e.school}, {e.start} – {e.end}
          </p>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="font-display border-b border-slate-200 pb-1 text-lg font-bold tracking-wide uppercase">
          Contact
        </h2>
        <p className="mt-3 text-sm">
          Email: <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <br />
          Mobile / WhatsApp: <a href={`tel:+${profile.phoneDigits}`}>{profile.phone}</a>
          <br />
          LinkedIn: <a href={profile.linkedin}>{profile.linkedin}</a>
        </p>
      </section>
    </main>
  );
}
