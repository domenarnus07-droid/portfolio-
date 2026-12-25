// © 2026 Domen Arnuš. Vse pravice pridržane.
// Logotip "DA" iz pik, kot v vizitki za terminal. Barve sledijo temi in izbrani barvi strani.
// Ob odprtju strani ga pisalo nariše v enem kosu, kot bi ga pisala roka (globals.css, .logo).
import type { CSSProperties } from "react";
import { LOGO } from "@/lib/banner";

// Vogali potez po vrsti: D navzdol in okoli loka, nato A čez vrh in prečka.
const CORNERS = [[0, 0], [0, 5], [1, 0], [3, 0], [4, 1], [4, 4], [3, 5], [1, 5], [6, 5], [6, 1], [7, 0], [9, 0], [10, 1], [10, 5], [7, 3], [9, 3]];
const PATH = CORNERS.map(([x, y], i) => `${i ? "L" : "M"}${x + 0.5} ${y + 0.5}`).join("");

// Pika se prižge takrat, ko gre pisalo čeznjo: delež poti od 0 do 1.
const passed = new Map<string, number>();
let length = 0;
CORNERS.forEach(([x, y], i) => {
  const [px, py] = CORNERS[i - 1] ?? [x, y];
  const steps = Math.max(Math.abs(x - px), Math.abs(y - py), 1);
  const size = Math.hypot(x - px, y - py);
  for (let s = 0; s <= steps; s++) {
    const at = [px + ((x - px) * s) / steps, py + ((y - py) * s) / steps];
    const key = at.join(" ");
    if (at.every(Number.isInteger) && !passed.has(key)) passed.set(key, length + (size * s) / steps);
  }
  length += size;
});

const DOTS = LOGO.flatMap((row, y) => [...row].flatMap((dot, x) =>
  dot === "#" ? [{ x, y, at: +((passed.get(`${x} ${y}`) ?? 0) / length).toFixed(3) }] : []));

export function Logo() {
  return (
    <span className="inline-flex min-h-11 items-center gap-3">
      <svg className="logo" viewBox="0 0 11 6" width="44" height="24" aria-hidden="true">
        <g shapeRendering="crispEdges">
          {DOTS.map((d) => <rect key={`${d.x} ${d.y}`} x={d.x} y={d.y} width="1" height="1" className={`logo-${d.y >> 1}`} style={{ "--at": d.at } as CSSProperties} />)}
        </g>
        <g className="logo-pen" style={{ offsetPath: `path("${PATH}")` }}>
          <path d="M0 0 .5-1.5 3.9-4.9 4.9-3.9 1.5-.5Z" />
          <circle r=".55" />
        </g>
      </svg>
      <span className="hidden h-6 w-px bg-current opacity-30 min-[360px]:block" aria-hidden="true" />
      <span className="hidden text-sm font-semibold min-[360px]:inline">Domen Arnuš</span>
    </span>
  );
}
