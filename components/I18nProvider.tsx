// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Slovenščina je v osnovnem paketu, ostali jeziki se naložijo šele,
// ko jih obiskovalec izbere.
import { startTransition, useCallback, useEffect, useState, type ReactNode } from "react";
import { sl, type Dict } from "@/lib/dict/sl";
import { I18nContext, type Lang } from "@/lib/i18n";

const KEY = "dc-lang";
const load: Record<Lang, () => Promise<Dict>> = {
  sl: async () => sl,
  en: async () => (await import("@/lib/dict/en")).en,
  hr: async () => (await import("@/lib/dict/hr")).hr,
  de: async () => (await import("@/lib/dict/de")).de,
};

export function I18nProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ lang: Lang; t: Dict }>({ lang: "sl", t: sl });

  const setLang = useCallback(async (lang: Lang) => {
    const t = await load[lang]();
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(KEY, lang);
    } catch {}
    // Prehod počaka, da so vsi deli strani pripravljeni, sicer React katerega izriše na novo.
    startTransition(() => setState({ lang, t }));
  }, []);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    if (saved && saved !== "sl" && saved in load) setLang(saved as Lang);
  }, [setLang]);

  return <I18nContext.Provider value={{ ...state, setLang }}>{children}</I18nContext.Provider>;
}
