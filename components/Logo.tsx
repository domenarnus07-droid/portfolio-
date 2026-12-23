// © 2026 Domen Arnuš. Vse pravice pridržane.
// Logotip "DA" iz pik, kot v vizitki za terminal. Barve sledijo temi in izbrani barvi strani.
import { LOGO } from "@/lib/banner";

const DOTS = LOGO.flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => ({ x: m.index, y, w: m[0].length })));

export function Logo() {
  return (
    <span className="inline-flex min-h-11 items-center gap-3">
      <svg className="logo" viewBox="0 0 11 6" width="44" height="24" shapeRendering="crispEdges" aria-hidden="true">
        {DOTS.map((d) => <rect key={`${d.x} ${d.y}`} x={d.x} y={d.y} width={d.w} height="1" className={`logo-${d.y >> 1}`} />)}
      </svg>
      <span className="hidden h-6 w-px bg-current opacity-30 min-[360px]:block" aria-hidden="true" />
      <span className="hidden text-sm font-semibold min-[360px]:inline">Domen Arnuš</span>
    </span>
  );
}
