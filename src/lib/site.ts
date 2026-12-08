/**
 * site.ts
 * Site-wide constants: canonical URL and navigation items.
 * Set NEXT_PUBLIC_SITE_URL (e.g. in Vercel) to your real domain so that
 * Open Graph, sitemap and robots use absolute production URLs.
 */

/** Canonical base URL of the deployed site (no trailing slash). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** A navbar entry pointing at a section id on the home page. */
export interface NavItem {
  id: string;
  label: string;
}

/** Order here = order in the navbar. Ids must match the <section id="..."> values. */
export const navItems: NavItem[] = [
  { id: "summary", label: "Summary" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];
