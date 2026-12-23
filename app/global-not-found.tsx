// © 2026 Domen Arnuš. Vse pravice pridržane.
// 404 za vse jezike. Pravi jezik po naslovu izbere brskalnik.
import type { Metadata } from "next";
import { NotFound } from "@/components/NotFound";
import { dicts } from "@/lib/dict";
import { siteConfig } from "@/lib/siteConfig";
import { Shell } from "./shell";

export { viewport } from "./shell";
export const metadata: Metadata = { title: `${dicts.sl.notFound.title} | ${siteConfig.name}` };

export default function GlobalNotFound() {
  return <Shell lang="sl"><NotFound /></Shell>;
}
