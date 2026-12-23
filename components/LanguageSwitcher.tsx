// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

import { LANGS, useI18n } from "@/lib/i18n";

export function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t.nav.language} className="flex text-sm font-medium">
      {LANGS.map((l) => (
        <button key={l.code} type="button" lang={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code}
          aria-label={l.name} className={`min-h-10 rounded-md px-2.5 ${lang === l.code ? "text-primary" : "text-muted hover:text-fg"}`}>
          {l.label}
        </button>
      ))}
    </div>
  );
}
