"use client";

// Drsnik prej/potem. Osnova je <input type="range">, zato deluje z miško,
// prstom in tipkovnico; slika "potem" se samo obreže (brez premikanja vsebine).
import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { beforeAfter } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { Drag } from "./icons";

export function BeforeAfter() {
  const { t } = useI18n();
  const [pos, setPos] = useState(50);

  return (
    <figure>
      <div className="ba" style={{ "--pos": `${pos}%` } as CSSProperties}>
        <Image src={beforeAfter.after} alt="" fill sizes="(max-width: 1152px) 100vw, 1088px" />
        <Image src={beforeAfter.before} alt="" fill sizes="(max-width: 1152px) 100vw, 1088px" className="ba-before" />
        <span className="ba-line" aria-hidden="true"><span className="ba-handle"><Drag /></span></span>
        <input type="range" min={0} max={100} value={pos} aria-label={t.featured.slider}
          aria-valuetext={`${t.featured.before} ${pos} %`}
          onChange={(e) => setPos(Number(e.target.value))} />
      </div>
      <figcaption className="mt-3 flex justify-between gap-4 text-sm">
        <span className="font-medium">{t.featured.before}</span>
        <span className="hidden text-muted sm:inline">{t.featured.hint}</span>
        <span className="font-medium">{t.featured.after}</span>
      </figcaption>
    </figure>
  );
}
