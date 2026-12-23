// © 2026 Domen Arnuš. Vse pravice pridržane.
import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { siteConfig } from "@/lib/siteConfig";

// Datum zadnje vsebinske spremembe; popravi ga, ko spremeniš besedila.
const updated = "2026-12-23";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteConfig.url, lastModified: updated, priority: 1 },
    ...projects.map((p) => ({
      url: `${siteConfig.url}/projekti/${p.id}`,
      lastModified: updated,
      priority: 0.7,
    })),
    { url: `${siteConfig.url}/zasebnost`, lastModified: updated, priority: 0.2 },
  ];
}
