// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Ponudba brez cen. "Povprašaj" pripravi prvi stavek v kontaktnem obrazcu.
import { useI18n } from "@/lib/i18n";
import { prefillMessage } from "@/lib/prefill";
import { Section } from "./Section";

export function Services() {
  const { t } = useI18n();
  return (
    <Section id="services" title={t.services.title} desc={t.services.desc} split>
      <ul className="border-b border-border">
        {t.services.items.map((s) => (
          <li key={s.id} className="offer">
            <h3 className="text-h3 font-semibold">{s.title}</h3>
            <p className="text-muted">{s.text}</p>
            <a href="#contact" className="btn btn-ghost" aria-label={`${t.services.ask}: ${s.title}`}
              onClick={() => prefillMessage(`${t.services.prefill}: ${s.title.toLowerCase()}. `)}>
              {t.services.ask}
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
