// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Podpis v nogi kot značka v kodi, <Domen Arnuš />: ko obiskovalec pride do dna, ga nalivno pero napiše z roko. Črnilo ima
// svojo obliko (debele in tanke poteze), pero pa ga odkriva z masko vzdolž svoje poti.
// Oblika se naloži šele v bližini noge, prostor zanjo je pripravljen že prej.
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useNear } from "@/lib/near";
import type { Ink } from "@/lib/signature";
import { siteConfig } from "@/lib/siteConfig";
import { useSeen } from "@/lib/useSeen";
import { PenTip } from "./PixelPen";

export function Signature() {
  const box = useRef<HTMLSpanElement>(null);
  const id = useId();
  const near = useNear(box);
  const [ink, setInk] = useState<Ink[]>([]);
  const [state, setState] = useState<"waits" | "writes" | "done">("waits");
  useSeen(box, () => setState("writes"), 1);
  useEffect(() => {
    if (near) void import("@/lib/signature").then((m) => setInk(m.INK), () => {});
  }, [near]);
  const writes = state === "writes";
  const time = (s: Ink["strokes"][number]) => ({ "--at": s.at, "--part": s.part }) as CSSProperties;
  const last = ink.at(-1)?.strokes.at(-1);
  return (
    <span ref={box} className={`signature is-${state}`}>
      <span className="sr-only">{siteConfig.name}</span>
      <b aria-hidden="true">&lt;</b>
      <svg viewBox="-2 0 494 82" aria-hidden="true">
        {ink.map((part, i) => (
          <g key={i}>
            {writes && (
              <mask id={`${id}${i}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="520" height="110">
                {part.strokes.map((s) => (
                  <path key={s.at} d={s.d} pathLength={1} style={time(s)} onAnimationEnd={s === last ? () => setState("done") : undefined} />
                ))}
              </mask>
            )}
            <path className="ink" d={part.d} mask={writes ? `url(#${id}${i})` : undefined} />
          </g>
        ))}
        {writes && ink.flatMap((part) => part.strokes).map((s) => <PenTip key={s.at} path={s.d} scale={9} style={time(s)} />)}
      </svg>
      <b aria-hidden="true">/&gt;</b>
    </span>
  );
}
