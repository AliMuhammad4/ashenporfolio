/**
 * jsonld.ts
 * Builds the schema.org Person JSON-LD from resume data (helps search engines
 * and AI crawlers understand who the site is about).
 */

import { education, experience, leadSkills, profile, skillGroups } from "@/data/resume";
import { siteUrl } from "./site";

/** Returns a serialised, XSS-safe JSON-LD string for a <script> tag. */
export function personJsonLd(): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.roleLine.split(" · "),
    description: `${profile.roleLine}. ${profile.roleSupport}`,
    telephone: profile.phone,
    url: siteUrl,
    email: `mailto:${profile.email}`,
    sameAs: [profile.linkedin],
    address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
    worksFor: { "@type": "Organization", name: experience[0].company },
    alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
    knowsAbout: [
      ...leadSkills.map((l) => l.title),
      ...leadSkills.flatMap((l) => l.skills),
      ...skillGroups.flatMap((g) => g.skills),
    ].filter((v, i, a) => a.indexOf(v) === i),
  };
  // Escape "<" so the payload can never close the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
