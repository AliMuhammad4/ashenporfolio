/**
 * jsonld.ts
 * Builds the schema.org Person JSON-LD from resume data (helps search engines
 * and AI crawlers understand who the site is about).
 */

import { education, experience, profile, skillGroups } from "@/data/resume";
import { siteUrl } from "./site";

/** Returns a serialised, XSS-safe JSON-LD string for a <script> tag. */
export function personJsonLd(): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    description: profile.tagline,
    url: siteUrl,
    email: `mailto:${profile.email}`,
    sameAs: [profile.linkedin],
    address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
    worksFor: { "@type": "Organization", name: experience[0].company },
    alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
    knowsAbout: skillGroups.flatMap((g) => g.skills),
  };
  // Escape "<" so the payload can never close the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
