// © 2026 Domen Arnuš. Vse pravice pridržane.
// Kaj je na strani novega od zadnjega obiska. Brskalnik si zapomni oznake sprememb, ki
// so bile ob obisku že objavljene. Datum ne zadošča, ker je sprememba lahko starejša od objave.
import type { Commit } from "./github";

const KEY = "dc-visit";

// Vrne null ob prvem obisku. Do konca obiska vrača isto, tudi če se stran osveži.
export function newSince(changes: Commit[]): Commit[] | null {
  try {
    const before = sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY) ?? "";
    sessionStorage.setItem(KEY, before);
    if (changes.length) localStorage.setItem(KEY, changes.map((c) => c.sha.slice(0, 7)).join(" "));
    return before ? changes.filter((c) => !before.includes(c.sha.slice(0, 7))) : null;
  } catch {
    return null;
  }
}
