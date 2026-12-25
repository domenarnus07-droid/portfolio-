// © 2026 Domen Arnuš. Vse pravice pridržane.
import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Featured } from "@/components/Featured";
import { Projects } from "@/components/Projects";
import { Services } from "@/components/Services";
import { SiteBuilder } from "@/components/SiteBuilder";
import { SiteCheck } from "@/components/SiteCheck";
import { Race } from "@/components/Race";
import { About } from "@/components/About";
import { Changes } from "@/components/Changes";
import { Contact } from "@/components/Contact";
import { AfterLoad } from "@/components/AfterLoad";
import { latestCommits } from "@/lib/github";
import { JsonLd, homeLd } from "@/lib/jsonLd";
import { asLang } from "@/lib/langs";
import { alternates } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };
const langOf = async (params: Props["params"]) => asLang((await params).lang) ?? "sl";

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ alternates: alternates(await langOf(params), "/") });

// Commiti z GitHuba se osvežijo največ enkrat na uro.
export const revalidate = 3600;

export default async function Home({ params }: Props) {
  const lang = await langOf(params);
  const { latest, site } = await latestCommits();
  return (
    <div className="relative">
      <JsonLd data={homeLd(lang)} />
      <Hero />
      <Featured />
      <Projects />
      <Services />
      <SiteBuilder />
      <SiteCheck />
      <Race />
      <About changes={site} />
      <Changes commits={latest} />
      <Contact />
      <AfterLoad part="git" />
    </div>
  );
}
