// © 2026 Domen Arnuš. Vse pravice pridržane.
// "Stran se zgradi pred očmi": element dobi obris z imenom, nato se napolni.
// Potek je v globals.css ([data-build]), vklopi ga skripta v layout.tsx.
import type { CSSProperties } from "react";

export const build = (order: number, name = "") =>
  ({ "data-build": name, style: { "--b": order } as CSSProperties });
