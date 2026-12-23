// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Kaj se zgodi s podatki, ki jih obiskovalec vpiše. Besedilo je v slovarju pod "privacy";
// ob vsaki novi stvari, ki kaj zbira ali pošilja, ga je treba dopolniti.
import { Fragment } from "react";
import { useI18n } from "@/lib/i18n";
import { siteConfig } from "@/lib/siteConfig";

export function Privacy() {
  const { t } = useI18n();
  const p = t.privacy;
  return (
    <article className="container-px pb-20 pt-10 sm:pt-14">
      <h1 className="text-h1 font-semibold">{p.title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{p.intro}</p>
      <div className="story mt-12">
        {p.parts.map((part) => (
          <Fragment key={part.title}>
            <h2 className="heading">{part.title}</h2>
            <div className="space-y-3">{part.text.map((x) => <p key={x} className="max-w-[44rem]">{x}</p>)}</div>
          </Fragment>
        ))}
        <h2 className="heading">{p.contact}</h2>
        <div>
          <p>{siteConfig.name}, <a className="link" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></p>
          <p className="mt-3 text-sm text-muted">{p.updated}</p>
        </div>
      </div>
    </article>
  );
}
