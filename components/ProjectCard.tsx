"use client";

// Kartica projekta. Ob prehodu z miško se dolg posnetek strani odpelje
// navzdol (samo CSS). Na telefonu se to zgodi, ko je kartica na sredini zaslona.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import type { Project } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { CodeList } from "./Code";
import { TransitionLink } from "./TransitionLink";
import { External, GitHub } from "./icons";

export function ProjectCard({ project }: { project: Project }) {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const [pan, setPan] = useState(false);

  useEffect(() => {
    if (!ref.current || !matchMedia("(hover: none)").matches) return;
    const observer = new IntersectionObserver(([e]) => setPan(e.isIntersecting), {
      rootMargin: "-45% 0px -45% 0px",
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const { long } = project;
  // Daljša stran potuje dlje, zato traja dlje: hitrost ostane enaka.
  const seconds = Math.max(1.6, (long.h / long.w - 0.625) * 2.4).toFixed(1);
  const href = `/projekti/${project.id}`;
  const imageId = `card-${project.id}`;

  return (
    <article ref={ref} className="card flex h-full flex-col overflow-hidden">
      <TransitionLink href={href} morph={imageId} tabIndex={-1} aria-hidden="true"
        className={`pan ${pan ? "is-pan" : ""}`} style={{ "--pan": `${seconds}s` } as CSSProperties}>
        <span id={imageId} className="pan-window">
          <Image src={long.src} alt="" width={long.w} height={long.h} sizes="(max-width: 640px) 100vw, 31vw" />
        </span>
      </TransitionLink>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-mono text-lg font-semibold">
          <TransitionLink href={href} morph={imageId} className="hover:text-primary">{project.title}</TransitionLink>
        </h3>
        <p className="mt-2 flex-1 text-sm text-muted">{t.items[project.id].short}</p>
        <p className="mt-4 text-sm"><CodeList items={project.tech.filter((x) => x !== "HTML" && x !== "CSS")} /></p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 font-mono text-sm">
          <TransitionLink href={href} morph={imageId} className="link">{t.projects.more}</TransitionLink>
          <a href={project.live} target="_blank" rel="noopener noreferrer" className="link">
            {t.projects.live} <External />
          </a>
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer" className="link">
              <GitHub /> {t.projects.code}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
