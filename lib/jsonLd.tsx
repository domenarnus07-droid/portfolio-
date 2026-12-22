// Strukturirani podatki za Google (schema.org).
import type { Project } from "@/data/projects";
import { sl } from "./dict/sl";
import { siteConfig } from "./siteConfig";

const personId = `${siteConfig.url}/#domen`;

export function JsonLd({ data }: { data: object }) {
  // "<" pobegnemo, da vsebina ne more zapreti oznake <script>.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export const homeLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: siteConfig.name,
      url: siteConfig.url,
      email: `mailto:${siteConfig.email}`,
      jobTitle: "Spletni razvijalec",
      address: { "@type": "PostalAddress", addressCountry: "SI" },
      sameAs: Object.values(siteConfig.social),
      makesOffer: sl.services.items.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.text, areaServed: "SI" },
      })),
    },
    {
      "@type": "WebSite",
      url: siteConfig.url,
      name: siteConfig.name,
      description: siteConfig.description,
      inLanguage: "sl",
      publisher: { "@id": personId },
    },
    {
      "@type": "FAQPage",
      mainEntity: sl.faq.items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export const projectLd = (p: Project) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CreativeWork",
      name: p.title,
      description: sl.items[p.id].short,
      url: `${siteConfig.url}/projekti/${p.id}`,
      image: `${siteConfig.url}/og/${p.id}.jpg`,
      keywords: p.tech.join(", "),
      creator: { "@type": "Person", "@id": personId, name: siteConfig.name },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: siteConfig.name, item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: p.title },
      ],
    },
  ],
});
