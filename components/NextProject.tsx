// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Konec strani projekta: vabilo na naslednjega. Ukaz v vrhu se ob prihodu v
// vidno polje natipka, telefon zdrsne izza računalnika, ob kliku pa se slika
// poveča v naslovno sliko nove strani.
import type { CSSProperties } from "react";
import type { Project } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { Img } from "./Img";
import { TransitionLink } from "./TransitionLink";
import { Branch, Right } from "./icons";

export function NextProject({ project }: { project: Project }) {
  const { t } = useI18n();
  const command = `git checkout ${project.id}`;
  return (
    <TransitionLink href={`/projekti/${project.id}`} morph="next-cover" className="next-project"
      aria-label={`${t.projects.next}: ${project.title}`} data-reveal>
      <span className="next-bar" aria-hidden="true">
        <Branch />
        <span className="next-command" style={{ "--n": command.length } as CSSProperties}><span>{command}</span></span>
      </span>
      <span className="next-body">
        <span className="block">
          <span className="block text-muted">{t.projects.next}</span>
          <span className="next-title">{project.title}</span>
          <span className="mt-4 block max-w-xl text-lg text-muted">{t.items[project.id].short}</span>
          <span className="btn btn-primary mt-7">{t.projects.more} <Right /></span>
        </span>
        <span className="tile-shots">
          <span id="next-cover" className="tile-screen">
            <Img src={project.cover} alt="" sizes="(max-width: 1023px) 66vw, 38vw" />
          </span>
          <span className="tile-phone">
            <Img src={project.phone} alt="" kind="phone" sizes="(max-width: 1023px) 20vw, 11vw" />
          </span>
        </span>
      </span>
    </TransitionLink>
  );
}
