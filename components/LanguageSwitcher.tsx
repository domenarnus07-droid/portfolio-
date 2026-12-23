// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Jeziki so prave povezave, da jih najdejo tudi iskalniki. Klik zamenja samo besedila.
import type { MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { LANGS, localHref, type Lang } from "@/lib/langs";

export function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  const path = usePathname();
  function pick(e: MouseEvent, code: Lang) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setLang(code);
  }
  return (
    <div role="group" aria-label={t.nav.language} className="flex text-sm font-medium">
      {LANGS.map((l) => (
        <a key={l.code} href={localHref(l.code, path)} hrefLang={l.code} lang={l.code} onClick={(e) => pick(e, l.code)}
          aria-current={lang === l.code ? "true" : undefined} aria-label={l.name}
          suppressHydrationWarning className={`inline-flex min-h-10 items-center rounded-md px-2.5 ${lang === l.code ? "text-primary" : "text-muted hover:text-fg"}`}>
          {l.label}
        </a>
      ))}
    </div>
  );
}
