"use client";

// O meni, znanje brez odstotkov in terminal.
import { skillGroups } from "@/data/projects";
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { Section } from "./Section";
import { Terminal } from "./Terminal";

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
          <dl className="know" aria-label={t.about.skills}>
            {(Object.keys(skillGroups) as (keyof typeof skillGroups)[]).map((g) => (
              <div key={g}>
                <dt className="text-muted">{t.about.groups[g]}</dt>
                <dd className="font-medium">{skillGroups[g].join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Terminal />
      </div>
    </Section>
  );
}
