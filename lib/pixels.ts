// © 2026 Domen Arnuš. Vse pravice pridržane.
// Črke iz pik: logotip "DA", napis v terminalu (lib/banner.ts), podpis v nogi in ime podjetja.
// Vsaka črka ima šest vrstic, strešice in pike nad njo so posebej.
const GLYPHS: Record<string, string> = {
  A: ".###. #...# #...# ##### #...# #...#", B: "####. #...# ####. #...# #...# ####.", C: ".#### #.... #.... #.... #.... .####",
  D: "####. #...# #...# #...# #...# ####.", E: "#### #... ###. #... #... ####", F: "#### #... ###. #... #... #...",
  G: ".#### #.... #.... #..## #...# .####", H: "#...# #...# ##### #...# #...# #...#", I: "# # # # # #",
  J: "...# ...# ...# ...# #..# .##.", K: "#...# #..#. ###.. #..#. #...# #...#", L: "#... #... #... #... #... ####",
  M: "#...# ##.## #.#.# #...# #...# #...#", N: "#...# ##..# #.#.# #..## #...# #...#", O: ".###. #...# #...# #...# #...# .###.",
  P: "####. #...# #...# ####. #.... #....", Q: ".###. #...# #...# #.#.# #..#. .##.#", R: "####. #...# #...# ####. #..#. #...#",
  S: ".#### #.... .###. ....# ....# ####.", T: "##### ..#.. ..#.. ..#.. ..#.. ..#..", U: "#...# #...# #...# #...# #...# .###.",
  V: "#...# #...# #...# #...# .#.#. ..#..", W: "#...# #...# #...# #.#.# ##.## #...#", X: "#...# .#.#. ..#.. ..#.. .#.#. #...#",
  Y: "#...# #...# .#.#. ..#.. ..#.. ..#..", Z: "##### ...#. ..#.. .#... #.... #####", Đ: ".####. .#...# ###..# .#...# .#...# .####.",
  0: ".##. #..# #..# #..# #..# .##.", 1: ".# ## .# .# .# .#", 2: "###. ...# ...# .##. #... ####", 3: "###. ...# .##. ...# ...# ###.",
  4: "#..# #..# #..# #### ...# ...#", 5: "#### #... ###. ...# ...# ###.", 6: ".##. #... ###. #..# #..# .##.", 7: "#### ...# ..#. ..#. .#.. .#..",
  8: ".##. #..# .##. #..# #..# .##.", 9: ".##. #..# #..# .### ...# .##.",
  "&": ".#... #.#.. .#... #.#.# #..#. .##.#", "+": "... ... .#. ### .#. ...", "-": "... ... ... ### ... ...", ".": ". . . . . #",
  ",": ".. .. .. .. .# #.", "'": "# # . . . .", "!": "# # # # . #", "/": "..# ..# .#. .#. #.. #..", " ": ".. .. .. .. .. ..",
};
const MARKS: Record<string, string[]> = { "\u030c": ["#.#", ".#."], "\u0301": [".##", "#.."], "\u0308": ["#.#", "..."] };
export const glyph = (char: string) => GLYPHS[char].split(" ");

export type Dot = { x: number; y: number; tone: number };
type Cell = [number, number];

const cells = (rows: string[], x: number, y: number): Cell[] =>
  rows.flatMap((row, j) => [...row].flatMap((dot, i): Cell[] => (dot === "#" ? [[x + i, y + j]] : [])));

// Vrstni red, v katerem bi črko napisala roka: do najbližje pike, če se da naravnost.
function stroke(all: Cell[]): Cell[] {
  const left = [...all];
  const edge = Math.min(...left.map((c) => c[0]));
  const side = left.filter((c) => c[0] === edge).sort((a, b) => a[1] - b[1]);
  const top = Math.min(...left.map((c) => c[1]));
  // Črka brez levega zgornjega vogala, ki stoji na tleh (A), se začne spodaj.
  let now = side[0][1] > top && side[side.length - 1][1] === top + 5 ? side[side.length - 1] : side[0];
  let way: Cell = [0, 1];
  const out: Cell[] = [];
  for (;;) {
    out.push(now);
    left.splice(left.indexOf(now), 1);
    if (!left.length) return out;
    const cost = ([x, y]: Cell) => {
      const dx = x - now[0], dy = y - now[1];
      return dx * dx + dy * dy - (dx * way[0] + dy * way[1] > 0 ? 0.1 : 0);
    };
    const next = left.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    way = [next[0] - now[0], next[1] - now[1]];
    now = next;
  }
}

const letters = (text: string) =>
  [...text.toUpperCase().normalize("NFD").replace(/D\u0335/g, "Đ")].filter((c) => c in GLYPHS || c in MARKS);

// Vrstice besedila v pike po vrsti risanja. Vrstica s strešicami je za tri pike višja.
export function draw(lines: string[]) {
  const dots: Dot[] = [];
  const made = lines.map((line) => {
    const chars = letters(line);
    const marked = chars.some((c) => c in MARKS);
    let x = 0, at = 0, wide = 0;
    const parts: { cells: Cell[]; mark: boolean }[] = [];
    for (const c of chars) {
      if (c in MARKS) {
        parts.push({ cells: cells(MARKS[c], at + Math.floor((wide - 3) / 2), 0), mark: true });
        continue;
      }
      const rows = glyph(c);
      at = x;
      wide = rows[0].length;
      x += wide + 1;
      parts.push({ cells: cells(rows, at, marked ? 3 : 0), mark: false });
    }
    return { parts, width: Math.max(0, x - 1), height: marked ? 9 : 6 };
  });
  const width = Math.max(...made.map((m) => m.width));
  let y = 0;
  for (const m of made) {
    const left = Math.floor((width - m.width) / 2);
    for (const p of m.parts) {
      if (p.cells.length) dots.push(...stroke(p.cells).map(([cx, cy]) => ({ x: cx + left, y: cy + y, tone: p.mark ? 0 : (cy - m.height + 6) >> 1 })));
    }
    y += m.height + 2;
  }
  return { dots, width, height: y - 2 };
}

// Pot konice čez vse pike in delež poti (0 do 1), pri katerem se prižge posamezna.
export function trace(dots: Dot[]) {
  let length = 0;
  const passed = dots.map((d, i) => (length += i ? Math.hypot(d.x - dots[i - 1].x, d.y - dots[i - 1].y) : 0));
  return {
    path: dots.map((d, i) => `${i ? "L" : "M"}${d.x + 0.5} ${d.y + 0.5}`).join(""),
    at: passed.map((p) => +(p / (length || 1)).toFixed(3)),
  };
}

// Ime razlomi na vrstice, pri katerih so pike v okvirju 3 : 1 največje.
export function fit(text: string) {
  const words = text.trim().split(/\s+/).filter((w) => letters(w).length);
  let best: ReturnType<typeof draw> | null = null, size = Infinity;
  for (let cuts = 0; cuts < 1 << Math.max(0, Math.min(words.length, 7) - 1); cuts++) {
    const lines = words.reduce<string[]>((all, w, i) => (i && !(cuts & (1 << (i - 1))) ? [...all.slice(0, -1), `${all[all.length - 1]} ${w}`] : [...all, w]), []);
    if (!lines.length) break;
    const made = draw(lines);
    const need = Math.max(Math.ceil((made.width + 6) / 3), made.height + 5);
    if (need < size) [best, size] = [made, need];
  }
  return best && { ...best, box: { width: size * 3, height: size } };
}
