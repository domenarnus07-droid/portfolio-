// © 2026 Domen Arnuš. Vse pravice pridržane.
// Podatki za iskalnike in povezave: vsaka stran pove, kje je v ostalih jezikih.
import { LANGS, localHref, type Lang } from "./langs";

export const languages = (path: string, base = "") => ({
  ...Object.fromEntries(LANGS.map((l) => [l.code, base + localHref(l.code, path)])),
  "x-default": base + localHref("en", path), // za vse ostale jezike
});

export const alternates = (lang: Lang, path: string) => ({ canonical: localHref(lang, path), languages: languages(path) });

// Slike za deljenje: slovenske so v /og, ostale v mapi svojega jezika. Številko povečaj ob menjavi slik.
export const shareImage = (lang: Lang, id: string, alt: string) => ({
  url: `/og/${lang === "sl" ? "" : `${lang}/`}${id}.jpg?v=5`, width: 1200, height: 630, alt,
});

export const locale = (lang: Lang) => LANGS.find((l) => l.code === lang)!.locale;
