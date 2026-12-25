// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Glavni projekt: Elektro Novateh s primerjavo stare in nove strani.
import { projects } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { BeforeAfter } from "./BeforeAfter";
import { TransitionLink } from "./TransitionLink";
import { External } from "./icons";

export function Featured() {
  const { t } = useI18n();
  const p = projects[0];

  return (
    <section id="projects" aria-labelledby="featured-title" className="band">
      <div className="container-px grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center lg:gap-[4vw]" data-reveal>
        <div>
          <h2 id="featured-title" className="heading text-h2">{t.featured.title}</h2>
          <p className="mt-5 max-w-2xl text-lg text-muted">{t.featured.lead}</p>
          <div className="mt-7 flex flex-wrap gap-3 max-sm:[&>*]:flex-auto">
            <TransitionLink href={`/projekti/${p.id}`} className="btn btn-primary">{t.featured.story}</TransitionLink>
            <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              {t.featured.visit} <External />
            </a>
          </div>
        </div>
        <BeforeAfter />
      </div>
    </section>
  );
}
