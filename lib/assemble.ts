// © 2026 Domen Arnuš. Vse pravice pridržane.
// QR koda se sestavi: polja priletijo z vseh strani in sedejo na svoje mesto.
// Vse se nariše na eno platno, ki sega čez rob kode; na koncu ostane SVG.
import { QUIET, type Matrix } from "./qr";

const FLIGHT = 800; // let enega polja v ms
const SPREAD = 600; // v tem času poletijo vsa

export function assemble(canvas: HTMLCanvasElement, target: Element, m: Matrix, done: () => void) {
  const area = canvas.getBoundingClientRect();
  const box = target.getBoundingClientRect();
  const g = canvas.getContext("2d")!;
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = area.width * dpr;
  canvas.height = area.height * dpr;
  g.scale(dpr, dpr);

  const color = `rgb(${getComputedStyle(canvas).getPropertyValue("--color-primary").trim().split(/\s+/).join(",")})`;
  const cell = box.width / (m.length + 2 * QUIET);
  const left = box.left - area.left;
  const top = box.top - area.top;
  const pieces = m.flatMap((row, y) =>
    row.flatMap((dark, x) => {
      if (!dark) return [];
      const angle = Math.random() * Math.PI * 2;
      const far = box.width * (0.65 + Math.random() * 0.35);
      return [{
        x: left + (x + QUIET) * cell,
        y: top + (y + QUIET) * cell,
        dx: Math.cos(angle) * far,
        dy: Math.sin(angle) * far,
        wait: Math.random() * SPREAD,
      }];
    })
  );

  let frame = 0;
  let start = 0;
  const draw = (now: number) => {
    start ||= now;
    g.clearRect(0, 0, area.width, area.height);
    for (const landed of [true, false]) {
      g.fillStyle = landed ? "#0b0e16" : color;
      for (const p of pieces) {
        const t = Math.min(1, (now - start - p.wait) / FLIGHT);
        if (t <= 0 || (t > 0.9) !== landed) continue;
        const rest = (1 - t) ** 4;
        g.globalAlpha = Math.min(1, t * 4);
        // Malenkost večje polje, da med sosednjimi ni svetlih špranj.
        g.fillRect(p.x + p.dx * rest, p.y + p.dy * rest, cell + 0.3, cell + 0.3);
      }
    }
    if (now - start < FLIGHT + SPREAD) frame = requestAnimationFrame(draw);
    else stop();
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    g.clearRect(0, 0, area.width, area.height);
    done();
  };
  frame = requestAnimationFrame(draw);
  return stop;
}
