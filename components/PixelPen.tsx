// © 2026 Domen Arnuš. Vse pravice pridržane.
// Pike in pisalo, ki jih riše: pika se prižge, ko gre konica čeznjo (globals.css, .pixels).
import type { CSSProperties } from "react";
import { trace, type Dot } from "@/lib/pixels";

// Kam odleti pika, ko se logotip razleti. Vedno enako, da se strežnik in brskalnik ujemata.
const fly = (i: number) => {
  const angle = i * 2.4, far = 5 + ((i * 7) % 11);
  return { "--dx": `${(Math.cos(angle) * far).toFixed(1)}px`, "--dy": `${(Math.sin(angle) * far).toFixed(1)}px` };
};

export function PenTip({ path, scale = 1, style }: { path: string; scale?: number; style?: CSSProperties }) {
  return (
    <g className="pen" style={{ offsetPath: `path("${path}")`, ...style }}>
      <g transform={scale === 1 ? undefined : `scale(${scale})`}>
        <path d="M0 0 .5-1.5 3.9-4.9 4.9-3.9 1.5-.5Z" />
        <circle r=".55" />
      </g>
    </g>
  );
}

// "shape" da piki drugo obliko (lib/nameArt.ts), sicer je kvadrat iz logotipa.
export function PixelPen({ dots, shape, flies = false }: { dots: Dot[]; shape?: (x: number, y: number) => string; flies?: boolean }) {
  const { path, at } = trace(dots);
  return (
    <>
      <g className="dots" shapeRendering={shape ? undefined : "crispEdges"}>
        {dots.map((d, i) => {
          const style = { "--at": at[i], ...(flies && fly(i)) } as CSSProperties;
          return shape
            ? <path key={i} d={shape(d.x, d.y)} style={style} />
            : <rect key={i} x={d.x} y={d.y} width="1" height="1" className={`logo-${d.tone}`} style={style} />;
        })}
      </g>
      <PenTip path={path} />
    </>
  );
}
