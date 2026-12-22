"use client";

// Ponudba brez cen. "Povprašaj" pripravi prvi stavek v kontaktnem obrazcu.
import { projects } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { prefillMessage } from "@/lib/prefill";
import { Section } from "./Section";
import { TransitionLink } from "./TransitionLink";
import { Check } from "./icons";

export function Services() {
  const { t } = useI18n();
  return (
    <Section id="services" title={t.services.title} desc={t.services.desc}>
      <div className="divide-y divide-border border-y border-border">
        {t.services.items.map((s) => {
          const example = projects.find((p) => p.id === s.project);
          return (
            <article key={s.id} className="grid gap-5 py-8 md:grid-cols-[1.1fr_1fr_auto] md:items-center md:gap-10">
              <div>
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-muted">{s.text}</p>
                {example && (
                  <p className="mt-2 text-sm text-muted">
                    {t.services.example}{" "}
                    <TransitionLink href={`/projekti/${example.id}`} className="link">{example.title}</TransitionLink>
                  </p>
                )}
              </div>
              <ul className="space-y-2">
                {s.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-1 shrink-0 text-primary"><Check /></span>
                    {point}
                  </li>
                ))}
              </ul>
              <a href="#contact" className="btn btn-ghost justify-self-start"
                aria-label={`${t.services.ask}: ${s.title}`}
                onClick={() => prefillMessage(`${t.services.prefill}: ${s.title.toLowerCase()}. `)}>
                {t.services.ask}
              </a>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
