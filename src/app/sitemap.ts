/**
 * sitemap.ts → /sitemap.xml
 * Lists the two public pages. Uses NEXT_PUBLIC_SITE_URL for absolute URLs.
 */

import type { MetadataRoute } from "next";
import { lastUpdated } from "@/data/resume";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, lastModified: lastUpdated, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/resume`, lastModified: lastUpdated, changeFrequency: "monthly", priority: 0.8 },
  ];
}
