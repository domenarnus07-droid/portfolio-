// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

import { useI18n } from "@/lib/i18n";

// Prva povezava za uporabnike tipkovnice; vidna šele ob fokusu.
export function SkipLink() {
  const { t } = useI18n();
  return (
    <a href="#main" className="btn btn-primary fixed left-4 top-3 z-[70] -translate-y-24 focus:translate-y-0">{t.nav.skip}</a>
  );
}
