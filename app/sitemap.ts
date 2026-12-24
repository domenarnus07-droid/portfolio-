// © 2026 Domen Arnuš. Vse pravice pridržane.
import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { LANGS, localHref } from "@/lib/langs";
import { languages } from "@/lib/seo";
import { siteConfig } from "@/lib/siteConfig";

// Datum zadnje vsebinske spremembe; popravi ga, ko spremeniš besedila.
const updated = "2026-12-24";

const pages = [
  { path: "/", priority: 1 },
  ...projects.map((p) => ({ path: `/projekti/${p.id}`, priority: 0.7 })),
  { path: "/zasebnost", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap(({ path, priority }) =>
    LANGS.map((l) => ({
      url: siteConfig.url + localHref(l.code, path),
      lastModified: updated,
      priority,
      alternates: { languages: languages(path, siteConfig.url) },
    }))
  );
}
