// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Sled pisala: poteg z miško po praznem delu vrha pusti pike v mreži logotipa, ki
// počasi ugasnejo. Platno nastane ob prvem potegu in riše samo, dokler kaj sveti.
import { useEffect, useRef } from "react";

const CELL = 11; // px, pika z razmikom
const DOT = 9;
const LIFE = 2600; // ms
const MOST = 400;
const EMPTY = ".hero, .hero-text, .hero-screen, .devices-fit, .devices";

export function PenTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const area = canvas.parentElement!;
    const c = canvas.getContext("2d")!;
    const dots = new Map<string, { x: number; y: number; born: number }>();
    let last: { x: number; y: number } | null = null;
    let colors = ["", ""];
    let frame = 0;

    function fit() {
      const dpr = Math.min(devicePixelRatio, 2);
      const { clientWidth: w, clientHeight: h } = area;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        c.scale(dpr, dpr);
      }
      const css = getComputedStyle(area);
      colors = ["--color-primary", "--color-fg"].map((v) => `rgb(${css.getPropertyValue(v)})`);
    }

    function draw(now: number) {
      for (const [key, d] of dots) {
        const age = Math.max(0, (now - d.born) / LIFE);
        const x = d.x * CELL, y = d.y * CELL;
        c.clearRect(x, y, CELL, CELL);
        if (age >= 1) {
          dots.delete(key);
          continue;
        }
        // Pika se prižge svetla, potem dobi barvo strani in ugasne.
        c.globalAlpha = (1 - age) ** 1.4 * 0.9;
        c.fillStyle = colors[age < 0.05 ? 1 : 0];
        c.fillRect(x + 1, y + 1, DOT, DOT);
      }
      frame = dots.size ? requestAnimationFrame(draw) : 0;
    }

    function mark(x: number, y: number) {
      const cell = { x: Math.floor(x / CELL), y: Math.floor(y / CELL), born: performance.now() };
      const key = `${cell.x} ${cell.y}`;
      if (dots.size < MOST || dots.has(key)) dots.set(key, cell);
      if (!frame) frame = requestAnimationFrame(draw);
    }

    const at = (e: PointerEvent) => {
      const r = area.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    function down(e: PointerEvent) {
      if (e.pointerType !== "mouse" || e.button !== 0 || !(e.target as Element).matches(EMPTY)) return;
      fit();
      last = at(e);
      mark(last.x, last.y);
    }
    function move(e: PointerEvent) {
      if (!last) return;
      if (!(e.buttons & 1)) return up();
      const to = at(e);
      const steps = Math.max(1, Math.ceil(Math.hypot(to.x - last.x, to.y - last.y) / (CELL / 2)));
      for (let i = 1; i <= steps; i++) mark(last.x + ((to.x - last.x) * i) / steps, last.y + ((to.y - last.y) * i) / steps);
      last = to;
    }
    const up = () => void (last = null);
    // Poteg, ki se začne na praznem, ne označuje besedila.
    const hold = (e: Event) => { if (last) e.preventDefault(); };

    area.addEventListener("pointerdown", down);
    area.addEventListener("pointermove", move, { passive: true });
    area.addEventListener("selectstart", hold);
    addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("selectstart", hold);
      removeEventListener("pointerup", up);
    };
  }, []);

  return <canvas ref={ref} width={0} height={0} className="pen-trail" aria-hidden="true" />;
}
