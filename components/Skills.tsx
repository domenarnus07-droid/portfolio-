"use client";

// Veščine brez odstotkov: ob vsaki piše, v katerem projektu je uporabljena.
// Izbran projekt osvetli tehnologije, s katerimi je narejen.
import { useState } from "react";
import { projects, siteTech, skillGroups } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { Section } from "./Section";

export function Skills() {
  const { t } = useI18n();
  const [pick, setPick] = useState("all");

  const sources = [
    ...projects.map((p) => ({ id: p.id as string, title: p.title, tech: p.tech })),
    { id: "site", title: t.skills.this, tech: siteTech },
  ];
  const chosen = sources.find((s) => s.id === pick);
  const usedIn = (tech: string) =>
    tech === "Git" ? sources : sources.filter((s) => s.tech.includes(tech));

  return (
    <Section id="skills" tone="raised" title={t.skills.title} desc={t.skills.desc}>
      <div role="group" aria-label={t.skills.desc} className="flex flex-wrap gap-2">
        {[{ id: "all", title: t.skills.all }, ...sources].map((s) => (
          <button key={s.id} type="button" onClick={() => setPick(s.id)} aria-pressed={pick === s.id} className="chip">
            {s.title}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        {(Object.keys(skillGroups) as (keyof typeof skillGroups)[]).map((g) => (
          <div key={g}>
            <h3 className="font-semibold">{t.skills.groups[g]}</h3>
            <ul className="mt-3">
              {skillGroups[g].map((tech) => {
                const used = usedIn(tech);
                const off = chosen && !used.includes(chosen);
                return (
                  <li key={tech} className={`skill ${off ? "is-off" : ""}`}>
                    <span className="font-medium">{tech}</span>
                    <span className="text-sm text-muted">{used.length === sources.length ? t.skills.all : used.map((s) => s.title).join(", ")}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
