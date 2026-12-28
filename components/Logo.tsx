// © 2026 Domen Arnuš. Vse pravice pridržane.
// Logotip "DA" iz pik, kot v vizitki za terminal. Barve sledijo temi in izbrani barvi strani.
// Ob odprtju strani ga nariše pisalo, ob odhodu na drugo stran pa se razleti (lib/logoFly.ts).
import { draw } from "@/lib/pixels";
import { PixelPen } from "./PixelPen";

const { dots, width, height } = draw(["DA"]);

export function Logo() {
  return (
    <span className="inline-flex min-h-11 items-center gap-3">
      <svg className="pixels is-on logo" viewBox={`0 0 ${width} ${height}`} width={width * 4} height={height * 4} aria-hidden="true">
        <PixelPen dots={dots} flies />
      </svg>
      <span className="hidden h-6 w-px bg-current opacity-30 min-[360px]:block" aria-hidden="true" />
      <span className="hidden text-sm font-semibold min-[360px]:inline">Domen Arnuš</span>
    </span>
  );
}
