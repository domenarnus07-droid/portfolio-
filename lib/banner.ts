// © 2026 Domen Arnuš. Vse pravice pridržane.
// Velike črke za terminal. Vsaka je narisana s pikami, dve vrstici pik gresta v eno
// vrstico znakov (▀ ▄ █), barva pa se od zgoraj navzdol počasi spreminja.
const LETTERS: Record<string, string[]> = {
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "####."],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", ".###."],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#", "#...#"],
  E: ["####", "#...", "###.", "#...", "#...", "####"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#"],
  R: ["####.", "#...#", "#...#", "####.", "#..#.", "#...#"],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  S: [".####", "#....", ".###.", "....#", "....#", "####."],
  " ": Array(6).fill(".."),
};
// Logotip "DA": v meniju (components/Logo.tsx), e-pošti (lib/contactMail.ts) in ikoni zavihka.
export const LOGO = LETTERS.D.map((row, i) => `${row}.${LETTERS.A[i]}`);

const CARON = ["#.#", ".#."];
const BLUES = [117, 75, 69, 63]; // barve 256-barvnega terminala

export function banner(text: string) {
  const glyphs = [...text].map((char) => {
    const rows = LETTERS[char === "Š" ? "S" : char];
    const blank = ".".repeat(rows[0].length);
    return [...(char === "Š" ? CARON.map((c) => `.${c}.`) : [blank, blank]), ...rows];
  });
  return BLUES.map((color, i) => {
    const [top, bottom] = [2 * i, 2 * i + 1].map((r) => glyphs.map((g) => g[r]).join("."));
    const line = [...top].map((dot, x) => (dot === "#" ? (bottom[x] === "#" ? "█" : "▀") : bottom[x] === "#" ? "▄" : " ")).join("");
    return `\x1b[38;5;${color}m${line.trimEnd()}\x1b[0m`;
  });
}
