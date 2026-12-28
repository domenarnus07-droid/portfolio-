// © 2026 Domen Arnuš. Vse pravice pridržane.
// Jeziki in njihovi naslovi: slovenščina je na "/", ostali na "/en", "/hr" in "/de".
// Povezave v kodi so zapisane brez jezika ("/projekti/studyos"), jezik doda localHref.
export type Lang = "sl" | "en" | "hr" | "de";
export const LANGS: { code: Lang; label: string; name: string; locale: string }[] = [
  { code: "sl", label: "SL", name: "Slovenščina", locale: "sl_SI" },
  { code: "en", label: "EN", name: "English", locale: "en_GB" },
  { code: "hr", label: "HR", name: "Hrvatski", locale: "hr_HR" },
  { code: "de", label: "DE", name: "Deutsch", locale: "de_DE" },
];

export const asLang = (code: string) => LANGS.find((l) => l.code === code)?.code;

// "/de/projekti/studyos" je nemščina in pot "/projekti/studyos".
export function splitLang(pathname: string): { lang: Lang; path: string } {
  const [, first, ...rest] = pathname.split("/");
  const lang = asLang(first);
  return lang ? { lang, path: `/${rest.join("/")}` } : { lang: "sl", path: pathname };
}

export function localHref(lang: Lang, href: string) {
  const [pathname, hash] = href.split("#");
  const { path } = splitLang(pathname || "/");
  const local = lang === "sl" ? path : `/${lang}${path === "/" ? "" : path}`;
  return hash === undefined ? local : `${local}#${hash}`;
}

// Oznaka za datume v brskalniku in na strežniku.
export const dateLocale = (lang: Lang) => LANGS.find((l) => l.code === lang)!.locale.replace("_", "-");
