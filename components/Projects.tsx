"use client";

import { projects } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { ProjectCard } from "./ProjectCard";
import { Section } from "./Section";

export function Projects() {
  const { t } = useI18n();
  return (
    <Section id="more-projects" title={t.projects.title}
      desc={<><span className="only-hover">{t.projects.desc}</span><span className="only-touch">{t.projects.descTouch}</span></>}>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.slice(1).map((p) => <ProjectCard key={p.id} project={p} />)}
      </div>
    </Section>
  );
}
