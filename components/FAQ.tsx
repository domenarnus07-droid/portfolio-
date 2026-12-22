"use client";

import { useI18n } from "@/lib/i18n";
import { Section } from "./Section";
import { Plus } from "./icons";

export function FAQ() {
  const { t } = useI18n();
  return (
    <Section id="faq" title={t.faq.title}>
      <div className="max-w-3xl divide-y divide-border border-y border-border">
        {t.faq.items.map((item) => (
          <details key={item.q} name="faq" className="faq">
            <summary>{item.q}<Plus /></summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
