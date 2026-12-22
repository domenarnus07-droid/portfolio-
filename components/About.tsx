"use client";

// O meni, znanje kot datoteka JSON (brez odstotkov) in terminal.
import { skillGroups } from "@/data/projects";
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { CodeList, Panel } from "./Code";
import { Section } from "./Section";
import { Terminal } from "./Terminal";

const groups = Object.keys(skillGroups) as (keyof typeof skillGroups)[];

export function About() {
  const { t } = useI18n();
  return (
    <Section id="about" title={t.about.title}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-2 lg:gap-[5vw]">
        <div>
          <div className="max-w-2xl space-y-4 text-lg">
            {t.about.p.map((p) => <p key={p}>{p}</p>)}
          </div>
          {siteConfig.cvPath && (
            <a href={siteConfig.cvPath} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-7">{t.about.cv}</a>
          )}
          <Panel file={`${t.about.skills}.json`} className="mt-8">
            <p>{"{"}</p>
            {groups.map((g, i) => (
              <p key={g} className="json-row">
                <span className="tok-key">&quot;{t.about.groups[g]}&quot;</span>: <CodeList items={skillGroups[g]} />{i < groups.length - 1 && ","}
              </p>
            ))}
            <p>{"}"}</p>
          </Panel>
        </div>
        <Terminal />
      </div>
    </Section>
  );
}
