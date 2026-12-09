/**
 * layout.tsx (root)
 * Global HTML shell: fonts (Space Grotesk + Inter via next/font), SEO metadata,
 * Open Graph/Twitter cards, JSON-LD Person schema and the global layers
 * (calm CSS mesh-gradient background, Lenis smooth scroll).
 */

import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import BackgroundLayer from "@/components/layout/BackgroundLayer";
import SmoothScroll from "@/components/layout/SmoothScroll";
import { profile } from "@/data/resume";
import { personJsonLd } from "@/lib/jsonld";
import { siteUrl } from "@/lib/site";
import "./globals.css";

/* ── Fonts (self-hosted at build time by next/font) ───────────────────── */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });

/* ── SEO metadata ─────────────────────────────────────────────────────── */
const title = `${profile.name} — Senior Software Engineer, Solution Architect & Project Delivery Lead`;
const description = `Senior Software Engineer, Solution Architect and Project & Delivery Lead with 10 years building and scaling modern web applications. ${profile.roleSupport}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s · ${profile.name}` },
  description,
  applicationName: `${profile.name} Portfolio`,
  authors: [{ name: profile.name, url: profile.linkedin }],
  keywords: [
    profile.name,
    "Senior Software Engineer",
    "Solution Architect",
    "Project Manager",
    "Delivery Lead",
    "Technical Lead",
    "Frontend Architect",
    "Full-Stack Developer",
    "AI Solutions Lead",
    "React",
    "Node.js",
    "TypeScript",
    "AWS",
    "Lahore",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: profile.name,
    title,
    description,
    firstName: "Syed Ahsan",
    lastName: "Ali",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F8FAFC",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning on <html>/<body>: some browser extensions (e.g. ColorZilla adds
    // cz-shortcut-listen="true" to <body>) edit these tags before React hydrates. This only
    // silences attribute differences on these two elements, not mismatches inside the page.
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <body className="min-h-screen overflow-x-clip" suppressHydrationWarning>
        {/* Structured data for search engines */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />

        {/* Skip link for keyboard users */}
        <a
          href="#main"
          className="text-electric sr-only z-[200] rounded-lg bg-white px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          Skip to content
        </a>

        {/* Global motion layers (all client-only, decorative) */}
        <BackgroundLayer />
        <SmoothScroll />

        {children}
      </body>
    </html>
  );
}
