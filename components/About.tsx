// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// O meni, znanje po skupinah (brez odstotkov) in terminal.
import { skillGroups } from "@/data/projects";
import { siteConfig } from "@/lib/siteConfig";
import type { Commit } from "@/lib/github";
import { useI18n } from "@/lib/i18n";
import { Section } from "./Section";
import { Terminal } from "./Terminal";

const groups = Object.keys(skillGroups) as (keyof typeof skillGroups)[];

export function About({ changes }: { changes: Commit[] }) {
  const { t } = useI18n();
  return (
    <Section id="about" title={t.about.title}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-2 lg:gap-[5vw]">
        <div>
          <div className="about-text">{t.about.p.map((p) => <p key={p}>{p}</p>)}</div>
          {siteConfig.cvPath && (
            <a href={siteConfig.cvPath} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-8">{t.about.cv}</a>
          )}
          <dl className="skills">
            {groups.map((g) => (
              <div key={g}><dt>{t.about.groups[g]}</dt><dd>{skillGroups[g].join(", ")}</dd></div>
            ))}
          </dl>
        </div>
        <Terminal changes={changes} />
      </div>
    </Section>
  );
}
