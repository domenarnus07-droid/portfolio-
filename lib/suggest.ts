// © 2026 Domen Arnuš. Vse pravice pridržane.
// Za stran 404: najde naslov, ki je najbolj podoben napačnemu.
import { projects } from "@/data/projects";
import type { Dict } from "./dict/sl";
import { navLinks } from "./siteConfig";

const plain = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");

// Najmanjše število popravljenih črk med besedama (Levenshtein).
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

export function suggest(path: string, nav: Dict["nav"]): string | null {
  const parts = path.split("/").map(plain).filter(Boolean);
  const word = (parts[parts.length - 1] ?? "").slice(0, 40);
  const pages = [
    ...projects.map((p) => ({ href: `/projekti/${p.id}`, names: [p.id, p.title] })),
    ...navLinks.filter((l) => l.id !== "home").map((l) => ({ href: `/#${l.id}`, names: [l.id, nav[l.key]] })),
  ];
  let best = { href: "", score: 1 };
  if (word.length > 1)
    for (const { href, names } of pages)
      for (const name of names.map(plain)) {
        // Del imena ("novateh") je dovolj dober zadetek, če ni prekratek.
        const part = word.length > 3 && (name.includes(word) || word.includes(name));
        const score = Math.min(distance(word, name) / Math.max(word.length, name.length), part ? 0.3 : 1);
        if (score < best.score) best = { href, score };
      }
  if (best.score <= 0.4) return best.href;
  return parts[0] && distance(parts[0], "projekti") <= 2 ? "/#projects" : null;
}
