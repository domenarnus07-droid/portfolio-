// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Podpis v nogi: ko obiskovalec pride do dna, ga pisalo napiše.
import { useRef, useState, type CSSProperties } from "react";
import { draw } from "@/lib/pixels";
import { siteConfig } from "@/lib/siteConfig";
import { useSeen } from "@/lib/useSeen";
import { PixelPen } from "./PixelPen";

const { dots, width, height } = draw([siteConfig.name]);

export function Signature() {
  const box = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  useSeen(box, () => setOn(true), 1);
  return (
    <span ref={box} className="inline-block shrink-0">
      <span className="sr-only">{siteConfig.name}</span>
      <svg className={`pixels ${on ? "is-on" : ""}`} viewBox={`0 0 ${width} ${height}`} width={width * 3} height={height * 3} style={{ "--time": "2.6s" } as CSSProperties} aria-hidden="true">
        <PixelPen dots={dots} />
      </svg>
    </span>
  );
}
