// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Drsnik prej/potem, podpisan kot sprememba v gitu (- staro, + novo). Osnova je <input type="range">, zato deluje z miško,
// prstom in tipkovnico; slika "potem" se samo obreže (brez premikanja vsebine).
// Ko pride v vidno polje, se enkrat zapelje sam, da je jasno, čemu služi.
import { useRef, useState, type CSSProperties } from "react";
import { beforeAfter } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { pageSizes } from "@/lib/imageWidths";
import { useSeen } from "@/lib/useSeen";
import { Img } from "./Img";
import { Drag } from "./icons";

// Pot črte: od sredine do stare strani, nato do nove in nazaj na sredino.
const PATH = [50, 92, 8, 50];
const LEG = 1100; // ms za en del poti
const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);

export function BeforeAfter({ wide = false }: { wide?: boolean }) {
  const { t } = useI18n();
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  useSeen(box, () => {
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      if (touched.current) return;
      const at = Math.max(0, now - start) / LEG;
      const leg = Math.min(PATH.length - 2, Math.floor(at));
      setPos(Math.round((PATH[leg] + (PATH[leg + 1] - PATH[leg]) * ease(Math.min(1, at - leg))) * 10) / 10);
      if (at < PATH.length - 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, 0.6);

  return (
    <figure>
      <div ref={box} className={`ba ${wide ? "is-wide" : ""}`} style={{ "--pos": `${pos}%` } as CSSProperties}>
        <Img src={beforeAfter.after} alt="" sizes={wide ? pageSizes : "(max-width: 1023px) 92vw, (max-width: 1279px) 60vw, 54vw"} />
        <Img src={beforeAfter.before} alt="" sizes={wide ? pageSizes : "(max-width: 1023px) 92vw, (max-width: 1279px) 60vw, 54vw"} className="ba-before" />
        <span className="ba-line" aria-hidden="true"><span className="ba-handle"><Drag /></span></span>
        <input type="range" min={0} max={100} value={pos} aria-label={t.featured.slider}
          aria-valuetext={`${t.featured.before} ${Math.round(pos)} %`}
          onPointerDown={() => { touched.current = true; }}
          onChange={(e) => { touched.current = true; setPos(Number(e.target.value)); }} />
      </div>
      <figcaption className="mt-3 flex justify-between gap-4 font-mono text-sm">
        <span><span className="text-danger" aria-hidden="true">-</span> {t.featured.before}</span>
        <span className="hidden text-muted sm:inline">{t.featured.hint}</span>
        <span><span className="text-ok" aria-hidden="true">+</span> {t.featured.after}</span>
      </figcaption>
    </figure>
  );
}
