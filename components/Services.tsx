// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Ponudba brez cen. "Povprašaj" izbere storitev v kontaktnem obrazcu.
import { useI18n } from "@/lib/i18n";
import { askFor, type What } from "@/lib/prefill";
import { Section } from "./Section";
import { ServiceIcon } from "./ServiceIcon";

export function Services() {
  const { t } = useI18n();
  return (
    <Section id="services" title={t.services.title} desc={t.services.desc} split>
      <ul className="border-b border-border">
        {t.services.items.map((s) => (
          <li key={s.id} className="offer">
            <h3 className="flex items-center gap-4 text-h3 font-semibold"><span className="contact-icon"><ServiceIcon id={s.id as What} /></span>{s.title}</h3>
            <p className="text-muted">{s.text}</p>
            <a href="#contact" className="btn btn-ghost" aria-label={`${t.services.ask}: ${s.title}`}
              onClick={() => askFor({ what: s.id as What })}>
              {t.services.ask}
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
