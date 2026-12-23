// © 2026 Domen Arnuš. Vse pravice pridržane.
// Poveže ponudbo s kontaktnim obrazcem, ne da bi si delila stanje.
const EVENT = "contact:prefill";

export const prefillMessage = (text: string) =>
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: text }));

export function onPrefill(handler: (text: string) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<string>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
