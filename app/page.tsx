// © 2026 Domen Arnuš. Vse pravice pridržane.
import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Featured } from "@/components/Featured";
import { Projects } from "@/components/Projects";
import { Services } from "@/components/Services";
import { SiteBuilder } from "@/components/SiteBuilder";
import { SiteCheck } from "@/components/SiteCheck";
import { About } from "@/components/About";
import { Changes } from "@/components/Changes";
import { Contact } from "@/components/Contact";
import { AfterLoad } from "@/components/AfterLoad";
import { latestCommits } from "@/lib/github";
import { JsonLd, homeLd } from "@/lib/jsonLd";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Commiti z GitHuba se osvežijo največ enkrat na uro.
export const revalidate = 3600;

export default async function Home() {
  const commits = await latestCommits();
  return (
    <div className="relative">
      <JsonLd data={homeLd} />
      <Hero />
      <Featured />
      <Projects />
      <Services />
      <SiteBuilder />
      <SiteCheck />
      <About />
      <Changes commits={commits} />
      <Contact />
      <AfterLoad part="git" />
    </div>
  );
}
