// © 2026 Domen Arnuš. Vse pravice pridržane.
// Zamisel iz "Sestavi si stran" kot povezava: /#za=Kavarna+Lipa&vrsta=gostilna&...
// Podatki so za znakom "#", zato jih brskalnik ne pošlje nobenemu strežniku.
import { COLORS, FONTS, KINDS, NAME_MAX, START, TONES, type Design } from "./mock";

const PARTS = [["vrsta", "kind", KINDS], ["barva", "color", Object.keys(COLORS)], ["ozadje", "tone", TONES], ["pisava", "font", FONTS]] as const;

export function ideaHash(design: Design) {
  const query = new URLSearchParams({ za: design.name.trim() });
  for (const [word, key] of PARTS) query.set(word, design[key]);
  return `#${query}`;
}

// Povezavo lahko spremeni kdorkoli, zato obvelja samo, kar je na seznamu izbir.
export function readIdea(hash: string): Design | null {
  const query = new URLSearchParams(hash.slice(1));
  if (!query.has("za")) return null;
  const name = query.get("za")!.replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
  const picked = PARTS.flatMap(([word, key, values]) => {
    const value = query.get(word) ?? "";
    return (values as readonly string[]).includes(value) ? [[key, value]] : [];
  });
  return { ...START, ...Object.fromEntries(picked), name };
}
