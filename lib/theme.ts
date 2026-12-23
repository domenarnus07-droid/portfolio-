// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Svetla ali temna tema. Zapisana je kot razred "dark" na <html> (nastavi ga že
// skripta v layout.tsx, zato ni utripa) in v localStorage, tukaj jo beremo in menjamo.
import { useSyncExternalStore } from "react";
import { typedTransition } from "./viewTransition";

export type Theme = "dark" | "light";
const EVENT = "dc-theme";
const read = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

function show(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  dispatchEvent(new Event(EVENT));
}

function subscribe(update: () => void) {
  // Zamenjava v drugem zavihku velja tudi tukaj.
  const other = (e: StorageEvent) => {
    if (e.key === "theme") show(e.newValue === "light" ? "light" : "dark");
  };
  addEventListener(EVENT, update);
  addEventListener("storage", other);
  return () => {
    removeEventListener(EVENT, update);
    removeEventListener("storage", other);
  };
}

export const useTheme = (): Theme => useSyncExternalStore(subscribe, read, () => "dark");

export function switchTheme() {
  const next = read() === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("theme", next);
  } catch {}
  typedTransition(() => show(next));
}
