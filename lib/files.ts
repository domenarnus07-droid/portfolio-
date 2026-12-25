// © 2026 Domen Arnuš. Vse pravice pridržane.
// Priponke v obrazcu: slike in PDF. Meje veljajo v brskalniku in na strežniku.
export const MAX_FILES = 3;
export const MAX_BYTES = 3_000_000; // vse skupaj; Vercel sprejme zahtevo do 4,5 MB, base64 pa doda tretjino
export const MAX_REQUEST = 4_200_000;
export const ACCEPT = "image/png,image/jpeg,image/webp,application/pdf";
export type Upload = { name: string; data: string }; // data je base64

// Vrsto pove začetek datoteke, ne njeno ime.
const KINDS: [string, (b: Uint8Array) => boolean][] = [
  ["png", (b) => [0x89, 0x50, 0x4e, 0x47].every((x, i) => b[i] === x)],
  ["jpg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["webp", (b) => String.fromCharCode(...b.slice(0, 4), ...b.slice(8, 12)) === "RIFFWEBP"],
  ["pdf", (b) => String.fromCharCode(...b.slice(0, 5)) === "%PDF-"],
];
export const kindOf = (bytes: Uint8Array) => KINDS.find(([, is]) => is(bytes))?.[0];

// Seznam za e-pošto ali null, kadar kaj ni v redu.
export function readFiles(value: unknown): { filename: string; content: string }[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_FILES) return null;
  let total = 0;
  const files = value.map((v: Partial<Upload> | null) => {
    if (typeof v?.name !== "string" || typeof v.data !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(v.data)) return null;
    const bytes = Buffer.from(v.data, "base64");
    total += bytes.length;
    const kind = kindOf(bytes);
    if (!kind) return null;
    const base = v.name.replace(/\.[^.]*$/, "").replace(/[^\p{L}\p{N} _-]+/gu, " ").trim().slice(0, 60) || "priponka";
    return { filename: `${base}.${kind}`, content: v.data };
  });
  return total <= MAX_BYTES && files.every((f) => f !== null) ? files : null;
}
