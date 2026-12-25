// © 2026 Domen Arnuš. Vse pravice pridržane.
// Pike in pisalo, ki jih riše: pika se prižge, ko gre konica čeznjo (globals.css, .pixels).
import type { CSSProperties } from "react";
import { trace, type Dot } from "@/lib/pixels";

// Kam odleti pika, ko se logotip razleti. Vedno enako, da se strežnik in brskalnik ujemata.
const fly = (i: number) => {
  const angle = i * 2.4, far = 5 + ((i * 7) % 11);
  return { "--dx": `${(Math.cos(angle) * far).toFixed(1)}px`, "--dy": `${(Math.sin(angle) * far).toFixed(1)}px` };
};

export function PixelPen({ dots, loose = false, flies = false }: { dots: Dot[]; loose?: boolean; flies?: boolean }) {
  const { path, at } = trace(dots);
  const box = loose ? { width: 0.9, height: 0.9, rx: 0.09 } : { width: 1, height: 1 };
  const pad = loose ? 0.05 : 0;
  return (
    <>
      <g shapeRendering={loose ? undefined : "crispEdges"}>
        {dots.map((d, i) => (
          <rect key={i} x={d.x + pad} y={d.y + pad} {...box} className={`logo-${d.tone}`} style={{ "--at": at[i], ...(flies && fly(i)) } as CSSProperties} />
        ))}
      </g>
      <g className="pen" style={{ offsetPath: `path("${path}")` }}>
        <path d="M0 0 .5-1.5 3.9-4.9 4.9-3.9 1.5-.5Z" />
        <circle r=".55" />
      </g>
    </>
  );
}
