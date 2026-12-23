// © 2026 Domen Arnuš. Vse pravice pridržane.
import type { Metadata } from "next";
import { Privacy } from "@/components/Privacy";
import { sl } from "@/lib/dict/sl";

export const metadata: Metadata = {
  title: sl.privacy.title,
  description: sl.privacy.intro,
  alternates: { canonical: "/zasebnost" },
};

export default function PrivacyPage() {
  return <Privacy />;
}
