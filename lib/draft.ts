// © 2026 Domen Arnuš. Vse pravice pridržane.
// Osnutek sporočila. Ostane samo v tem zavihku (sessionStorage), dokler ga
// obiskovalec ne pošlje, izbriše ali zavihka ne zapre.
import { readBrief, type Brief } from "./brief";

const KEY = "contact-draft";
export type Draft = { name: string; email: string; message: string; brief: Brief; note: string; lead: string };

const isEmpty = (d: Draft) => !d.name && !d.email && !d.message && !Object.values(d.brief).some(Boolean);
const text = (v: unknown) => (typeof v === "string" ? v : "");

export function readDraft(): Draft | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (!d) return null;
    const draft = { name: text(d.name), email: text(d.email), message: text(d.message), brief: readBrief(d.brief), note: text(d.note), lead: text(d.lead) };
    return isEmpty(draft) ? null : draft;
  } catch {
    return null;
  }
}

export function saveDraft(draft: Draft) {
  try {
    if (isEmpty(draft)) sessionStorage.removeItem(KEY);
    else sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {} // Brez shrambe obrazec deluje naprej, samo osnutka ni.
}
