// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Praznična koda: od 1. decembra do 6. januarja za vrhom strani snežijo drobni znaki kode.
// Znaki so na ploščici, ki se ponavlja; premikata se samo dve
// plasti (transform), zato sneženje ne obremeni drsenja.
import { useEffect, useRef } from "react";
import { onTheme } from "@/lib/onTheme";
import { isHoliday } from "@/lib/season";
import { reducedMotion } from "@/lib/viewTransition";

// Drobni znaki (*, +, piki) so videti kot snežinke in se ne mešajo s kodo in besedilom.
const TILE = { w: 720, h: 900 };
const LAYERS = [
  { count: 21, size: 19, alpha: 0.6 },
  { count: 36, size: 13, alpha: 0.4 },
];
// Črte znaka kot [x1, y1, x2, y2], v delih velikosti; ničelna dolžina je pika.
const STAR = [[0, -0.28, 0, 0.28], [-0.24, -0.14, 0.24, 0.14], [-0.24, 0.14, 0.24, -0.14]];
const SIGNS = [STAR, STAR, STAR, [[-0.24, 0, 0.24, 0], [0, -0.24, 0, 0.24]], [[0, 0, 0, 0]], [[0, -0.2, 0, -0.2], [0, 0.1, -0.06, 0.26]]];

// Vsak znak dobi svoje polje v mreži, da se med seboj ne prekrivajo. Ploščica je ena sama
// pot SVG (okoli 1 kB): brez platna in PNG-ja, ki bi ob odpiranju zadržala procesor.
function tilePath(count: number, size: number) {
  const cols = Math.round(Math.sqrt(count * 0.8));
  const rows = Math.ceil(count / cols);
  let path = "";
  for (let i = 0; i < count; i++) {
    const x = ((i % cols) + 0.2 + Math.random() * 0.6) * (TILE.w / cols);
    const y = (Math.floor(i / cols) + 0.2 + Math.random() * 0.6) * (TILE.h / rows);
    const turn = (Math.random() - 0.5) * 0.9;
    const [cos, sin] = [Math.cos(turn) * size, Math.sin(turn) * size];
    const at = (u: number, v: number) => `${(x + u * cos - v * sin).toFixed(1)} ${(y + u * sin + v * cos).toFixed(1)}`;
    for (const [x1, y1, x2, y2] of SIGNS[Math.floor(Math.random() * SIGNS.length)]) path += `M${at(x1, y1)}L${at(x2, y2)}`;
  }
  return path;
}

const tile = (path: string, size: number, color: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${TILE.w}" height="${TILE.h}"><path d="${path}" stroke="${color}" stroke-width="${size / 11}" stroke-linecap="round"/></svg>`)}")`;

export function CodeSnow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (!isHoliday() || reducedMotion()) return;
    const paths = LAYERS.map((l) => tilePath(l.count, l.size));
    const paint = () => {
      const color = `rgb(${getComputedStyle(el).getPropertyValue("--color-primary").trim().replace(/\s+/g, ",")})`;
      Array.from(el.children as HTMLCollectionOf<HTMLElement>).forEach((layer, i) => {
        layer.style.backgroundImage = tile(paths[i], LAYERS[i].size, color);
      });
    };
    paint();
    el.classList.add("is-on");
    const stopTheme = onTheme(paint);
    // Ko vrha ni na zaslonu, sneg miruje.
    const seen = new IntersectionObserver(([e]) => el.classList.toggle("is-falling", e.isIntersecting));
    seen.observe(el);
    return () => {
      stopTheme();
      seen.disconnect();
    };
  }, []);

  return <div ref={ref} className="snow" aria-hidden="true">{LAYERS.map((l) => <span key={l.size} style={{ opacity: l.alpha }} />)}</div>;
}
