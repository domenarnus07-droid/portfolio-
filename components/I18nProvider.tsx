// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Jezik pove naslov strani, njegov slovar pride s strežnika. Ob menjavi jezika se
// naslov zamenja brez novega nalaganja, zato obrazec, terminal in drsenje ostanejo.
import { startTransition, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { Dict } from "@/lib/dict/sl";
import { I18nContext } from "@/lib/i18n";
import { localHref, splitLang, type Lang } from "@/lib/langs";
import { scrambleHeadings } from "@/lib/scramble";
import { siteConfig } from "@/lib/siteConfig";

const load: Record<Lang, () => Promise<Dict>> = {
  sl: async () => (await import("@/lib/dict/sl")).sl,
  en: async () => (await import("@/lib/dict/en")).en,
  hr: async () => (await import("@/lib/dict/hr")).hr,
  de: async () => (await import("@/lib/dict/de")).de,
};
const loaded: Partial<Record<Lang, Dict>> = {}; // polni se samo v brskalniku
const get = async (lang: Lang) => (loaded[lang] ??= await load[lang]());

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function I18nProvider({ lang, dict, children }: { lang: Lang; dict: Dict; children: ReactNode }) {
  const { lang: wanted, path } = splitLang(usePathname());
  const [state, setState] = useState(() => {
    const ready = loaded[wanted];
    return ready ? { lang: wanted, t: ready } : { lang, t: dict };
  });

  useEffect(() => {
    loaded[lang] ??= dict;
    let current = true;
    // Isti jezik ne spremeni ničesar, zato se stran ob odpiranju ne izriše dvakrat.
    // Prehod počaka, da so vsi deli strani pripravljeni, sicer React katerega izriše na novo.
    void get(wanted).then((t) => { if (current) startTransition(() => setState((s) => (s.lang === wanted && s.t === t ? s : { lang: wanted, t }))); }, () => {});
    return () => { current = false; };
  }, [lang, dict, wanted]);

  useEffect(() => {
    document.documentElement.lang = state.lang;
    if (path === "/") document.title = state.t.site.title;
    if (path === "/zasebnost") document.title = `${state.t.privacy.title} | ${siteConfig.name}`;
  }, [state, path]);

  // Naslovi se sestavijo iz premešanih črk, ko obiskovalec sam zamenja jezik.
  const picked = useRef(false);
  useIsoLayoutEffect(() => {
    if (picked.current) scrambleHeadings();
    picked.current = false;
  }, [state.lang]);

  const setLang = useCallback(async (next: Lang) => {
    try {
      localStorage.setItem("dc-lang", next);
    } catch {}
    const href = localHref(next, location.pathname) + location.hash;
    try {
      await get(next);
      picked.current = true;
      history.replaceState(null, "", href);
    } catch {
      location.assign(href);
    }
  }, []);

  return <I18nContext.Provider value={{ ...state, setLang }}>{children}</I18nContext.Provider>;
}
