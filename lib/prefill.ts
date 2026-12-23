// © 2026 Domen Arnuš. Vse pravice pridržane.
// Poveže ponudbo s kontaktnim obrazcem, ne da bi si delila stanje.
import type { Brief } from "./brief";

const EVENT = "contact:ask";
export type What = NonNullable<Brief["what"]>;

export const askFor = (what: What) =>
  window.dispatchEvent(new CustomEvent<What>(EVENT, { detail: what }));

export function onAsk(handler: (what: What) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<What>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
