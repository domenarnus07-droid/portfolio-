// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Večjezičnost (SL / EN / HR / DE): besedila za komponente. Napolni jih
// components/I18nProvider.tsx, zato slovar pride v brskalnik samo enkrat.
import { createContext, useContext } from "react";
import type { Dict } from "./dict/sl";

export type Lang = "sl" | "en" | "hr" | "de";
export const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: "sl", label: "SL", name: "Slovenščina" },
  { code: "en", label: "EN", name: "English" },
  { code: "hr", label: "HR", name: "Hrvatski" },
  { code: "de", label: "DE", name: "Deutsch" },
];

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Dict };
export const I18nContext = createContext<Ctx | null>(null);

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n mora biti znotraj I18nProvider");
  return ctx;
}
