// © 2026 Domen Arnuš. Vse pravice pridržane.
// Stran, ki jo app/sw.js shrani vnaprej in pokaže, ko obiskovalcu zmanjka povezave.
import type { Metadata } from "next";
import { Offline } from "@/components/Offline";
import { dicts } from "@/lib/dict";
import { asLang } from "@/lib/langs";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, text } = dicts[asLang((await params).lang) ?? "sl"].offline;
  return { title, description: text, robots: { index: false } };
}

export default function OfflinePage() {
  return <Offline />;
}
