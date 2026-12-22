import type { Metadata } from "next";
import { Intro } from "@/components/Intro";
import { Hero } from "@/components/Hero";
import { Featured } from "@/components/Featured";
import { Projects } from "@/components/Projects";
import { Services } from "@/components/Services";
import { About } from "@/components/About";
import { Changes } from "@/components/Changes";
import { Contact } from "@/components/Contact";
import { latestCommits } from "@/lib/github";
import { JsonLd, homeLd } from "@/lib/jsonLd";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Commiti z GitHuba se osvežijo največ enkrat na uro.
export const revalidate = 3600;

export default async function Home() {
  const commits = await latestCommits();
  return (
    <>
      <JsonLd data={homeLd} />
      <Intro />
      <Hero />
      <Featured />
      <Projects />
      <Services />
      <About />
      <Changes commits={commits} />
      <Contact />
    </>
  );
}
