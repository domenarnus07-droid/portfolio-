// © 2026 Domen Arnuš. Vse pravice pridržane.
// Ime v pikah kot slika: oblike pik, preliv barve in datoteka SVG ali PNG.
import type { Dot } from "./pixels";

export const SHAPES = ["square", "circle", "diamond"] as const;
export type Shape = (typeof SHAPES)[number];
export const INK = "#0b0e16", GRID = "#1a2233";

const n = (v: number) => +v.toFixed(2);
export const shapeAt: Record<Shape, (x: number, y: number) => string> = {
  square: (x, y) => `M${n(x + 0.18)} ${n(y + 0.06)}h.64a.12.12 0 0 1 .12.12v.64a.12.12 0 0 1-.12.12h-.64a.12.12 0 0 1-.12-.12v-.64a.12.12 0 0 1 .12-.12z`,
  circle: (x, y) => `M${n(x + 0.06)} ${n(y + 0.5)}a.44.44 0 0 1 .88 0a.44.44 0 0 1-.88 0z`,
  diamond: (x, y) => `M${n(x + 0.5)} ${n(y - 0.04)}l.54.54l-.54.54l-.54-.54z`,
};

const mix = (a: string, b: string, part: number) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - part) + parseInt(b.slice(i, i + 2), 16) * part).toString(16).padStart(2, "0")).join("")}`;
// Od svetlega vrha do polne barve spodaj.
export const inks = ([strong, light]: readonly [string, string]) => [mix(light, "#ffffff", 0.35), light, mix(light, strong, 0.7)];

export type Art = { width: number; height: number; dots: Dot[]; top: number; tall: number; shape: Shape; colors: string[] };

// S temnim ozadjem za deljenje ali prosojna za uporabo na spletni strani.
export function toSvg({ width, height, dots, top, tall, shape, colors }: Art, back: boolean) {
  const at = shapeAt[shape];
  const grid = back ? Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => at(x, y)).join("")).join("") : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width * 40}" height="${height * 40}"><defs>`
    + `<linearGradient id="a" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${top + tall}">${colors.map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join("")}</linearGradient>`
    + (back ? `<radialGradient id="b"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="c"><path d="M0 0h${width}v${height}H0z" fill="url(#b)"/></mask>` : "")
    + `</defs>${back ? `<path d="M0 0h${width}v${height}H0z" fill="${INK}"/><path d="${grid}" fill="${GRID}" mask="url(#c)"/>` : ""}`
    + `<path d="${dots.map((d) => at(d.x, d.y)).join("")}" fill="url(#a)"/></svg>`;
}

export async function toPng(art: Art): Promise<Blob | null> {
  const image = new Image();
  image.src = URL.createObjectURL(new Blob([toSvg(art, true)], { type: "image/svg+xml" }));
  try {
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = Math.round((1800 * art.height) / art.width);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((done) => canvas.toBlob(done, "image/png"));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(image.src);
  }
}
