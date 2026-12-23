// © 2026 Domen Arnuš. Vse pravice pridržane.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectStory } from "@/components/ProjectStory";
import { projects } from "@/data/projects";
import { dicts } from "@/lib/dict";
import { JsonLd, projectLd } from "@/lib/jsonLd";
import { asLang, localHref } from "@/lib/langs";
import { alternates, locale, shareImage } from "@/lib/seo";
import { siteConfig } from "@/lib/siteConfig";

type Props = { params: Promise<{ lang: string; id: string }> };
const find = (id: string) => projects.find((p) => p.id === id);

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, lang: code } = await params;
  const project = find(id);
  const lang = asLang(code);
  if (!project || !lang) return {};
  const { title } = project;
  const description = dicts[lang].items[project.id].short;
  const path = `/projekti/${project.id}`;
  return {
    title,
    description,
    alternates: alternates(lang, path),
    openGraph: { type: "article", locale: locale(lang), siteName: siteConfig.name, url: localHref(lang, path), title, description, images: [shareImage(lang, project.id, title)] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { id, lang: code } = await params;
  const project = find(id);
  const lang = asLang(code);
  if (!project || !lang) notFound();
  return (
    <>
      <JsonLd data={projectLd(lang, project)} />
      <ProjectStory id={project.id} />
    </>
  );
}
