// © 2026 Domen Arnuš. Vse pravice pridržane.
import type { Metadata } from "next";
import { Privacy } from "@/components/Privacy";
import { dicts } from "@/lib/dict";
import { asLang } from "@/lib/langs";
import { alternates } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang) ?? "sl";
  const { title, intro } = dicts[lang].privacy;
  return { title, description: intro, alternates: alternates(lang, "/zasebnost") };
}

export default function PrivacyPage() {
  return <Privacy />;
}
