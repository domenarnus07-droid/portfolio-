// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Ostali projekti, vsak v svoji vrstici z enako velikimi slikami.
import { projects } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { ProjectTile } from "./ProjectTile";

export function Projects() {
  const { t } = useI18n();
  return (
    <section id="more-projects" aria-labelledby="more-title" className="band">
      <header className="container-px" data-reveal>
        <h2 id="more-title" className="heading text-h2">{t.projects.title}</h2>
        <p className="mt-4 text-lg text-muted">
          <span className="only-hover">{t.projects.desc}</span><span className="only-touch">{t.projects.descTouch}</span>
        </p>
      </header>
      <div className="container-px">
        {projects.slice(1).map((p) => <ProjectTile key={p.id} project={p} />)}
      </div>
    </section>
  );
}
