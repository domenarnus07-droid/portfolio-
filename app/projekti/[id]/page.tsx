// © 2026 Domen Arnuš. Vse pravice pridržane.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectStory } from "@/components/ProjectStory";
import { projects } from "@/data/projects";
import { sl } from "@/lib/dict/sl";
import { JsonLd, projectLd } from "@/lib/jsonLd";

type Props = { params: Promise<{ id: string }> };
const find = (id: string) => projects.find((p) => p.id === id);

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = find((await params).id);
  if (!project) return {};
  const description = sl.items[project.id].short;
  const image = { url: `/og/${project.id}.jpg?v=3`, width: 1200, height: 630, alt: project.title };
  return {
    title: project.title,
    description,
    alternates: { canonical: `/projekti/${project.id}` },
    openGraph: { type: "article", title: project.title, description, images: [image] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const project = find((await params).id);
  if (!project) notFound();
  return (
    <>
      <JsonLd data={projectLd(project)} />
      <ProjectStory id={project.id} />
    </>
  );
}
