// © 2026 Domen Arnuš. Vse pravice pridržane.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/app/shell";
import { dicts } from "@/lib/dict";
import { LANGS, asLang } from "@/lib/langs";
import { locale, shareImage } from "@/lib/seo";
import { siteConfig } from "@/lib/siteConfig";

export { viewport } from "@/app/shell";

type Props = { params: Promise<{ lang: string }>; children: React.ReactNode };

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((l) => ({ lang: l.code }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang) ?? "sl";
  const { site, footer } = dicts[lang];
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: site.title, template: `%s | ${siteConfig.name}` },
    description: site.description,
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    other: { copyright: `© 2026 ${siteConfig.name}. ${footer.rights}` },
    openGraph: { type: "website", locale: locale(lang), siteName: siteConfig.name, images: [shareImage(lang, "home", site.title)] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function Layout({ params, children }: Props) {
  const lang = asLang((await params).lang);
  if (!lang) notFound();
  return <Shell lang={lang}>{children}</Shell>;
}
