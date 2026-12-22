"use client";

// Večjezičnost (SL / EN / HR). Slovenščina je v osnovnem paketu,
// angleščina in hrvaščina se naložita šele, ko ju obiskovalec izbere.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { sl, type Dict } from "./dict/sl";

export type Lang = "sl" | "en" | "hr";
export const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: "sl", label: "SL", name: "Slovenščina" },
  { code: "en", label: "EN", name: "English" },
  { code: "hr", label: "HR", name: "Hrvatski" },
];

const KEY = "dc-lang";
const load: Record<Lang, () => Promise<Dict>> = {
  sl: async () => sl,
  en: async () => (await import("./dict/en")).en,
  hr: async () => (await import("./dict/hr")).hr,
};

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Dict };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ lang: Lang; t: Dict }>({ lang: "sl", t: sl });

  const setLang = useCallback(async (lang: Lang) => {
    const t = await load[lang]();
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(KEY, lang);
    } catch {}
    setState({ lang, t });
  }, []);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    if (saved === "en" || saved === "hr") setLang(saved);
  }, [setLang]);

  return <I18nContext.Provider value={{ ...state, setLang }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n mora biti znotraj I18nProvider");
  return ctx;
}
