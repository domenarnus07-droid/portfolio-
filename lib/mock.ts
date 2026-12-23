// © 2026 Domen Arnuš. Vse pravice pridržane.
// Izbire za "Sestavi si stran". Vsaka barva ima odtenek za svetlo in za temno ozadje,
// besedilo na njej pa je bela oziroma skoraj črna, da je vedno berljivo.
export const KINDS = ["obrt", "trgovina", "gostilna", "salon"] as const;
export const TONES = ["light", "dark"] as const;
export const FONTS = ["modern", "classic"] as const;
export const COLORS = {
  blue: ["#1d5cd6", "#6eacfc"],
  green: ["#157347", "#5fd39a"],
  red: ["#c02626", "#ff8a80"],
  orange: ["#b04a06", "#ffab6b"],
  violet: ["#6a3fc4", "#b9a3ff"],
  graphite: ["#374151", "#c3ccdb"],
} as const;

export const NAME_MAX = 34;

export type Design = {
  name: string;
  kind: (typeof KINDS)[number];
  color: keyof typeof COLORS;
  tone: (typeof TONES)[number];
  font: (typeof FONTS)[number];
};

export const START: Design = { name: "", kind: "gostilna", color: "green", tone: "light", font: "classic" };

// "Kavarna Lipa d.o.o." postane "kavarna-lipa.si".
export function address(name: string, end: string) {
  const own = end === "de" ? name.replace(/[äöü]/gi, "$&e") : name; // v nemščini je "ü" v naslovu "ue"
  const plain = own.toLowerCase().replace(/đ/g, "d").replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(d\.?\s?o\.?\s?o|s\.?\s?p|gmbh)\b\.?/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  // Predolgo ime skrajša na cele besede.
  const short = plain.length > 28 ? plain.slice(0, 29).replace(/-[^-]*$/, "").slice(0, 28) : plain;
  return `${short || "podjetje"}.${end}`;
}
