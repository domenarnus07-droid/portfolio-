"use client";

// Glavni projekt: Elektro Novateh s primerjavo stare in nove strani.
import Image from "next/image";
import { projects } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { BeforeAfter } from "./BeforeAfter";
import { TransitionLink } from "./TransitionLink";
import { External } from "./icons";

export function Featured() {
  const { t } = useI18n();
  const p = projects[0];
  const text = t.items["elektro-novateh"];

  return (
    <section id="projects" aria-labelledby="featured-title" className="scroll-mt-16 bg-raised py-16 sm:py-24">
      <div className="container-px" data-reveal>
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-2xl">
            <h2 id="featured-title" className="text-h2 font-semibold">{t.featured.title}</h2>
            <p className="mt-3 text-muted">{t.featured.lead}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <TransitionLink href={`/projekti/${p.id}`} className="btn btn-primary">{t.featured.story}</TransitionLink>
            <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              {t.featured.visit} <External />
            </a>
          </div>
        </div>

        <div className="mt-10"><BeforeAfter /></div>

        <ul className="shot-row">
          {p.gallery.slice(0, 3).map((src, i) => (
            <li key={src}>
              <div className="shot">
                <Image src={src} alt={text.captions[i]} fill sizes="(max-width: 640px) 80vw, 350px" />
              </div>
              <p className="mt-2.5 text-sm text-muted">{text.captions[i]}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
