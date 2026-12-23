// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Praznična koda: od 1. decembra do 6. januarja za vrhom strani snežijo drobni znaki kode.
// Znaki se enkrat narišejo na ploščico, ki se ponavlja; premikata se samo dve
// plasti (transform), zato sneženje ne obremeni drsenja.
import { useEffect, useRef } from "react";
import { reducedMotion } from "@/lib/viewTransition";

// Drobni znaki so videti kot snežinke in se ne mešajo s kodo in besedilom.
const SIGNS = ["*", "*", "*", "+", ".", ";"];
const TILE = { w: 720, h: 900 };
const LAYERS = [
  { count: 21, size: 19, alpha: 0.6 },
  { count: 36, size: 13, alpha: 0.4 },
];

const inSeason = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);

// Vsak znak dobi svoje polje v mreži, da se med seboj ne prekrivajo.
function drawTile(count: number, size: number, family: string, color: string) {
  const canvas = document.createElement("canvas");
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = TILE.w * dpr;
  canvas.height = TILE.h * dpr;
  const g = canvas.getContext("2d")!;
  g.scale(dpr, dpr);
  g.font = `${size}px ${family}`;
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const cols = Math.round(Math.sqrt(count * 0.8));
  const rows = Math.ceil(count / cols);
  for (let i = 0; i < count; i++) {
    const x = ((i % cols) + 0.2 + Math.random() * 0.6) * (TILE.w / cols);
    const y = (Math.floor(i / cols) + 0.2 + Math.random() * 0.6) * (TILE.h / rows);
    g.save();
    g.translate(x, y);
    g.rotate((Math.random() - 0.5) * 0.9);
    g.fillText(SIGNS[Math.floor(Math.random() * SIGNS.length)], 0, 0);
    g.restore();
  }
  return canvas.toDataURL();
}

export function CodeSnow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (!inSeason() || reducedMotion()) return;
    const family = getComputedStyle(el).fontFamily;
    const paint = () => {
      const color = `rgb(${getComputedStyle(el).getPropertyValue("--color-primary").trim().replace(/\s+/g, ",")})`;
      Array.from(el.children as HTMLCollectionOf<HTMLElement>).forEach((layer, i) => {
        layer.style.backgroundImage = `url(${drawTile(LAYERS[i].count, LAYERS[i].size, family, color)})`;
      });
    };
    paint();
    el.classList.add("is-on");
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributeFilter: ["class", "data-accent"] });
    // Ko vrha ni na zaslonu, sneg miruje.
    const seen = new IntersectionObserver(([e]) => el.classList.toggle("is-falling", e.isIntersecting));
    seen.observe(el);
    return () => {
      theme.disconnect();
      seen.disconnect();
    };
  }, []);

  return <div ref={ref} className="snow" aria-hidden="true">{LAYERS.map((l) => <span key={l.size} style={{ opacity: l.alpha }} />)}</div>;
}
