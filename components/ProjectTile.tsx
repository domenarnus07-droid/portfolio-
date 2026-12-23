// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Vrstica projekta: besedilo, ob njem enako visoka posnetka računalnika in telefona.
// Miška na sliki pokaže rentgen (XRay), na dotik pa se dolg posnetek strani
// odpelje navzdol, ko je vrstica na sredini zaslona. Telefon enkrat zdrsne izza računalnika.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { useSeen } from "@/lib/useSeen";
import { Img } from "./Img";
import { TransitionLink } from "./TransitionLink";
import { XRay } from "./XRay";
import { External, GitHub } from "./icons";

export function ProjectTile({ project }: { project: Project }) {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const [pan, setPan] = useState(false);
  const [out, setOut] = useState(false);
  useSeen(ref, () => setOut(true));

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
    <article ref={ref} className="tile" data-reveal>
      <div>
        <h3 className="heading text-h3">
          <TransitionLink href={href} morph={imageId}>{project.title}</TransitionLink>
        </h3>
        <p className="mt-4 max-w-xl text-lg text-muted">{t.items[project.id].short}</p>
        <p className="mt-4 max-w-xl font-mono text-[0.8125rem] leading-6 text-muted">{project.tech.filter((x) => x !== "HTML" && x !== "CSS").join(", ")}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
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
        className={`tile-shots ${pan ? "is-pan" : ""}`} style={{ "--pan": `${seconds}s` } as CSSProperties}>
        <span id={imageId} className="tile-screen">
          <XRay id={project.id}>
            <Img src={project.wide} alt="" sizes="(max-width: 1023px) 70vw, (max-width: 1279px) 45vw, 41vw" className="only-hover" />
            <Img src={long.src} alt="" kind="long" width={long.w} height={long.h} sizes="70vw" className="only-touch" />
          </XRay>
        </span>
        <span className={`tile-phone ${out ? "is-out" : ""}`}>
          <Img src={project.phone} alt="" kind="phone" sizes="(max-width: 1023px) 21vw, 13vw" />
        </span>
      </TransitionLink>
    </article>
  );
}
