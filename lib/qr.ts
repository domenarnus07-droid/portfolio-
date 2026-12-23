// © 2026 Domen Arnuš. Vse pravice pridržane.
// QR koda: iz vnosa naredi vsebino, iz vsebine polja in iz polj pot za SVG.
import qrcode from "qrcode-generator";

export const KINDS = ["url", "tel", "mail"] as const;
export type Kind = (typeof KINDS)[number];
export type Matrix = boolean[][];
export const QUIET = 4; // prazen rob, ki ga zahteva standard

// Šumniki in druge črke zunaj ASCII.
qrcode.stringToBytes = (s: string) => Array.from(new TextEncoder().encode(s));

// Vsebina kode ali null, kadar vnos ni veljaven.
export function content(kind: Kind, input: string): string | null {
  const v = input.trim();
  if (kind === "tel") {
    const number = v.replace(/[\s()/.-]/g, "");
    return /^\+?\d{3,15}$/.test(number) ? `tel:${number}` : null;
  }
  if (kind === "mail") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? `mailto:${v}` : null;
  const url = /^[a-z]+:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const { protocol, hostname } = new URL(url);
    return /^https?:$/.test(protocol) && /[^.]\.[^.]{2,}$/.test(hostname) && !/\s/.test(v) ? url : null;
  } catch {
    return null;
  }
}

export function matrix(data: string): Matrix {
  const qr = qrcode(0, "M");
  qr.addData(data, "Byte");
  qr.make();
  const size = qr.getModuleCount();
  return Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => qr.isDark(y, x)));
}

// Polja, ki ustrezajo pogoju, kot ena pot. Sosednja v vrstici so en pravokotnik.
export function toPath(m: Matrix, pick: (x: number, y: number) => boolean = () => true) {
  let d = "";
  m.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const from = x;
      while (x < row.length && row[x] && pick(x, y)) x++;
      if (x > from) d += `M${from + QUIET} ${y + QUIET}h${x - from}v1h${from - x}z`;
    }
  });
  return d;
}

export function toSvg(m: Matrix) {
  const s = m.length + 2 * QUIET;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${s}v${s}H0z"/><path d="${toPath(m)}"/></svg>`;
}
