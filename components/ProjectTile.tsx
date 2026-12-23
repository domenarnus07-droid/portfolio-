"use client";

// Polje projekta. Miška na sliki pokaže rentgen (XRay), na telefonu pa se dolg
// posnetek strani odpelje navzdol, ko je polje na sredini zaslona.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import type { Project } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { TransitionLink } from "./TransitionLink";
import { XRay } from "./XRay";
import { External, GitHub } from "./icons";

export function ProjectTile({ project }: { project: Project }) {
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
    <article ref={ref} className="tile">
      <div className="tile-text">
        <h3 className="text-h3 font-semibold">
          <TransitionLink href={href} morph={imageId}>{project.title}</TransitionLink>
        </h3>
        <p className="mt-3 max-w-md text-muted">{t.items[project.id].short}</p>
        <p className="mt-3 max-w-md font-mono text-[0.8125rem] text-muted">{project.tech.filter((x) => x !== "HTML" && x !== "CSS").join(", ")}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <TransitionLink href={href} morph={imageId} className="btn btn-ghost">{t.projects.more}</TransitionLink>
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
      <TransitionLink href={href} morph={imageId} tabIndex={-1} aria-hidden="true"
        className={`tile-shot pan ${pan ? "is-pan" : ""}`} style={{ "--pan": `${seconds}s` } as CSSProperties}>
        <XRay id={project.id}>
          <span id={imageId} className="pan-window">
            <Image src={long.src} alt="" width={long.w} height={long.h} sizes="(max-width: 1024px) 92vw, 42vw" />
          </span>
        </XRay>
      </TransitionLink>
    </article>
  );
}
