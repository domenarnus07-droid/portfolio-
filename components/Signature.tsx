// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Podpis v nogi: ko obiskovalec pride do dna, ga pisalo napiše z roko.
// Poteze se naložijo šele v bližini noge, prostor zanje je pripravljen že prej.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useNear } from "@/lib/near";
import { siteConfig } from "@/lib/siteConfig";
import { useSeen } from "@/lib/useSeen";
import { PenTip } from "./PixelPen";

type Strokes = typeof import("@/lib/signature").STROKES;

export function Signature() {
  const box = useRef<HTMLSpanElement>(null);
  const near = useNear(box);
  const [strokes, setStrokes] = useState<Strokes>([]);
  const [on, setOn] = useState(false);
  useSeen(box, () => setOn(true), 1);
  useEffect(() => {
    if (near) void import("@/lib/signature").then((m) => setStrokes(m.STROKES), () => {});
  }, [near]);
  const time = (s: Strokes[number]) => ({ "--at": s.at, "--part": s.part }) as CSSProperties;
  return (
    <span ref={box} className={`signature ${on ? "is-on" : ""}`}>
      <span className="sr-only">{siteConfig.name}</span>
      <svg viewBox="0 0 214.4 41.9" aria-hidden="true">
        {strokes.map((s) => <path key={s.at} d={s.d} pathLength={1} style={time(s)} />)}
        {strokes.map((s) => <PenTip key={s.at} path={s.d} scale={4.5} style={time(s)} />)}
      </svg>
    </span>
  );
}
