// © 2026 Domen Arnuš. Vse pravice pridržane.
// Poveže ostale razdelke s kontaktnim obrazcem, ne da bi si delili stanje.
import type { Brief } from "./brief";

const EVENT = "contact:ask";
export type What = NonNullable<Brief["what"]>;
// "note" je stavek, ki gre na začetek sporočila, npr. zamisel iz razdelka "Sestavi si stran",
// "file" pa slika, ki se pripne.
export type Ask = { what: What; site?: Brief["site"]; note?: string; file?: File };

export const askFor = (ask: Ask) => window.dispatchEvent(new CustomEvent<Ask>(EVENT, { detail: ask }));

export function onAsk(handler: (ask: Ask) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<Ask>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
