// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Besedila za komponente v jeziku, ki ga pove naslov strani. Napolni jih
// components/I18nProvider.tsx, zato slovar pride v brskalnik samo enkrat.
import { createContext, useContext } from "react";
import type { Dict } from "./dict/sl";
import type { Lang } from "./langs";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Dict };
export const I18nContext = createContext<Ctx | null>(null);

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n mora biti znotraj I18nProvider");
  return ctx;
}
