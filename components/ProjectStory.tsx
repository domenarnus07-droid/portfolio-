// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Stran projekta kot zgodba: izhodišče, kaj sem naredil, rezultat.
import dynamic from "next/dynamic";
import { projects, type ProjectId } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { Img } from "./Img";
import { BeforeAfter } from "./BeforeAfter";
import { Gallery } from "./Gallery";
import { TransitionLink } from "./TransitionLink";
import { XRay } from "./XRay";
import { External, GitHub, Left, Right } from "./icons";

// Naloži se samo na strani tega projekta.
const QrMaker = dynamic(() => import("./QrMaker").then((m) => m.QrMaker));

export function ProjectStory({ id }: { id: ProjectId }) {
  const { t } = useI18n();
  const index = projects.findIndex((p) => p.id === id);
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const text = t.items[id];

  return (
    <article className="container-px pb-20 pt-10 sm:pt-14">
      <TransitionLink href="/#projects" className="link text-sm"><Left /> {t.projects.back}</TransitionLink>

      <header className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-2xl">
          <h1 className="text-h1 font-semibold">{p.title}</h1>
          <p className="mt-4 text-lg text-muted">{text.short}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-primary">{t.projects.live} <External /></a>
          {p.github && (
            <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><GitHub /> {t.projects.code}</a>
          )}
        </div>
      </header>
      <p className="mt-4 text-sm text-muted">{t.projects.slow}{!p.github && ` ${t.projects.closed}`}</p>

      <div data-cover className="shot mt-8 lg:aspect-[21/9]" style={{ viewTransitionName: "project-cover" } as React.CSSProperties}>
        <XRay id={id}><Img src={p.cover} alt={p.title} priority sizes="92vw" /></XRay>
      </div>

      {id === "qr-generator" && <QrMaker />}

      <div className="story mt-14">
        <h2 className="heading">{t.projects.problem}</h2>
        <p className="text-lg">{text.problem}</p>

        <h2 className="heading">{t.projects.did}</h2>
        <div>
          <ul className="story-list">{text.did.map((d) => <li key={d}>{d}</li>)}</ul>
          <p className="mt-6 text-sm text-muted">{t.projects.tech}: <span className="font-mono">{p.tech.join(", ")}</span></p>
        </div>

        <h2 className="heading">{t.projects.result}</h2>
        <div>
          <p className="text-lg">{text.result}</p>
          <dl className="mt-7 grid gap-6 sm:grid-cols-3">
            {text.facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end gap-1">
                <dt className="text-sm text-muted">{f.label}</dt>
                <dd className="text-2xl font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {id === "elektro-novateh" && <div className="mt-16" data-reveal><BeforeAfter wide /></div>}

      <section className="mt-16" aria-labelledby="gallery-title">
        <h2 id="gallery-title" className="heading mb-6 text-h2">{t.projects.gallery}</h2>
        <Gallery images={p.gallery} captions={text.captions} />
      </section>

      <TransitionLink href={`/projekti/${next.id}`} morph="next-cover" className="next-project">
        <span className="next-text">
          <span className="block text-sm text-muted">{t.projects.next}</span>
          <span className="mt-1 flex items-center gap-3 text-h2 font-semibold">{next.title} <Right /></span>
        </span>
        <span id="next-cover" className="next-cover"><Img src={next.cover} alt="" sizes="(max-width: 767px) 60vw, 34vw" /></span>
      </TransitionLink>
    </article>
  );
}
