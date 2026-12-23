// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Poudarjena barva strani. Zapisana je na <html data-accent> (nastavi jo že
// skripta v layout.tsx) in v localStorage, tukaj jo samo beremo in menjamo.
import { useSyncExternalStore } from "react";
import { withTransition } from "./viewTransition";

export const ACCENTS = ["blue", "green", "violet", "orange"] as const;
export type Accent = (typeof ACCENTS)[number];

const EVENT = "dc-accent";
const read = () => ACCENTS.find((a) => a === document.documentElement.dataset.accent) ?? "blue";

function subscribe(update: () => void) {
  addEventListener(EVENT, update);
  return () => removeEventListener(EVENT, update);
}

export const useAccent = (): Accent => useSyncExternalStore(subscribe, read, () => "blue");

export function setAccent(next: Accent) {
  withTransition(() => {
    document.documentElement.dataset.accent = next;
  });
  try {
    localStorage.setItem("dc-accent", next);
  } catch {}
  // Barva se ob prehodu zamenja z zamikom, zato jo za prikaz nastavimo takoj.
  document.documentElement.dataset.accent = next;
  dispatchEvent(new Event(EVENT));
}
