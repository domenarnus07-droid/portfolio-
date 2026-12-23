// © 2026 Domen Arnuš. Vse pravice pridržane.
// Strukturirani podatki za Google (schema.org).
import type { Project } from "@/data/projects";
import { dicts } from "./dict";
import { localHref, type Lang } from "./langs";
import { shareImage } from "./seo";
import { siteConfig } from "./siteConfig";

const personId = `${siteConfig.url}/#domen`;

export function JsonLd({ data }: { data: object }) {
  // "<" pobegnemo, da vsebina ne more zapreti oznake <script>.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export const homeLd = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: siteConfig.name,
      url: siteConfig.url,
      email: `mailto:${siteConfig.email}`,
      jobTitle: dicts[lang].site.job,
      address: { "@type": "PostalAddress", addressCountry: "SI" },
      sameAs: Object.values(siteConfig.social),
      makesOffer: dicts[lang].services.items.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.text, areaServed: "SI" },
      })),
    },
    {
      "@type": "WebSite",
      url: siteConfig.url + localHref(lang, "/"),
      name: siteConfig.name,
      description: dicts[lang].site.description,
      inLanguage: lang,
      publisher: { "@id": personId },
    },
  ],
});

export const projectLd = (lang: Lang, p: Project) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CreativeWork",
      name: p.title,
      description: dicts[lang].items[p.id].short,
      url: siteConfig.url + localHref(lang, `/projekti/${p.id}`),
      inLanguage: lang,
      image: siteConfig.url + shareImage(lang, p.id, "").url,
      keywords: p.tech.join(", "),
      creator: { "@type": "Person", "@id": personId, name: siteConfig.name },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: siteConfig.name, item: siteConfig.url + localHref(lang, "/") },
        { "@type": "ListItem", position: 2, name: p.title },
      ],
    },
  ],
});
