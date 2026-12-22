"use client";

// Ponudba brez cen. "Povprašaj" pripravi prvi stavek v kontaktnem obrazcu.
import { useI18n } from "@/lib/i18n";
import { prefillMessage } from "@/lib/prefill";
import { Section } from "./Section";

export function Services() {
  const { t } = useI18n();
  return (
    <Section id="services" tone="raised" title={t.services.title} desc={t.services.desc}>
      <div className="grid gap-x-12 gap-y-10 md:grid-cols-3">
        {t.services.items.map((s) => (
          <article key={s.id} className="offer">
            <h3 className="font-mono text-xl font-semibold">
              <span className="sr-only">{s.title}</span>
              <span className="tok-fn" aria-hidden="true">{s.fn}<span className="tok-cmt">()</span></span>
            </h3>
            <p className="mb-5 mt-2 flex-1 text-muted">{s.text}</p>
            <a href="#contact" className="btn btn-ghost" aria-label={`${t.services.ask}: ${s.title}`}
              onClick={() => prefillMessage(`${t.services.prefill}: ${s.title.toLowerCase()}. `)}>
              {t.services.ask}
            </a>
          </article>
        ))}
      </div>
    </Section>
  );
}
