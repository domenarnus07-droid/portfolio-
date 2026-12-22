import type { Metadata } from "next";
import { Intro } from "@/components/Intro";
import { Hero } from "@/components/Hero";
import { Featured } from "@/components/Featured";
import { Projects } from "@/components/Projects";
import { Skills } from "@/components/Skills";
import { Services } from "@/components/Services";
import { About } from "@/components/About";
import { FAQ } from "@/components/FAQ";
import { Contact } from "@/components/Contact";
import { ChatBot } from "@/components/ChatBot";
import { JsonLd, homeLd } from "@/lib/jsonLd";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <JsonLd data={homeLd} />
      <Intro />
      <Hero />
      <Featured />
      <Projects />
      <Skills />
      <Services />
      <About />
      <FAQ />
      <Contact />
      <ChatBot />
    </>
  );
}
