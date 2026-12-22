"use client";

// O meni + pot (prej ločena razdelka "Trenutno gradim" in "Časovnica") + terminal.
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { Section } from "./Section";
import { Terminal } from "./Terminal";

export function About() {
  const { t } = useI18n();
  return (
    <Section id="about" tone="raised" title={t.about.title}>
      <div className="grid gap-12 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <div className="space-y-4 text-lg">
            {t.about.p.map((p) => <p key={p}>{p}</p>)}
          </div>
          {siteConfig.cvPath && (
            <a href={siteConfig.cvPath} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-7">{t.about.cv}</a>
          )}
          <h3 className="mb-4 mt-10 text-xl font-semibold">{t.about.path}</h3>
          <ol className="path">
            {t.about.timeline.map((item) => (
              <li key={item.title}>
                <span className="text-sm tabular-nums text-muted">{item.year}</span>
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <Terminal />
      </div>
    </Section>
  );
}
