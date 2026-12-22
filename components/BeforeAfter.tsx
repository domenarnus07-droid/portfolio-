"use client";

// Drsnik prej/potem, podpisan kot sprememba v gitu (- staro, + novo). Osnova je <input type="range">, zato deluje z miško,
// prstom in tipkovnico; slika "potem" se samo obreže (brez premikanja vsebine).
import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { beforeAfter } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { Drag } from "./icons";

export function BeforeAfter({ wide = false }: { wide?: boolean }) {
  const { t } = useI18n();
  const [pos, setPos] = useState(50);

  return (
    <figure>
      <div className={`ba ${wide ? "is-wide" : ""}`} style={{ "--pos": `${pos}%` } as CSSProperties}>
        <Image src={beforeAfter.after} alt="" fill sizes={wide ? "92vw" : "(max-width: 1024px) 92vw, 62vw"} />
        <Image src={beforeAfter.before} alt="" fill sizes={wide ? "92vw" : "(max-width: 1024px) 92vw, 62vw"} className="ba-before" />
        <span className="ba-line" aria-hidden="true"><span className="ba-handle"><Drag /></span></span>
        <input type="range" min={0} max={100} value={pos} aria-label={t.featured.slider}
          aria-valuetext={`${t.featured.before} ${pos} %`}
          onChange={(e) => setPos(Number(e.target.value))} />
      </div>
      <figcaption className="mt-3 flex justify-between gap-4 font-mono text-sm">
        <span><span className="text-danger" aria-hidden="true">-</span> {t.featured.before}</span>
        <span className="hidden text-muted sm:inline">{t.featured.hint}</span>
        <span><span className="text-ok" aria-hidden="true">+</span> {t.featured.after}</span>
      </figcaption>
    </figure>
  );
}
