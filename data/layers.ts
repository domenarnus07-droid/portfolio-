// © 2026 Domen Arnuš. Vse pravice pridržane.
// Deli naslovnega posnetka projektov za stran v plasteh (components/Layers.tsx).
// Mere so v odstotkih posnetka 16:10: od leve, od vrha, širina, višina.
import type { ProjectId } from "./projects";

type Kind =
  | "text" // vrstice besedila, zadnje število pove, koliko jih je
  | "accent" // gumb ali poudarek v barvi strani
  | "card" // okvir, v katerem je kaj drugega
  | "image";
export type Part = [kind: Kind, x: number, y: number, w: number, h: number, lines?: number];
export type Look = { bg: string; ink: string; accent: string; parts: Part[] };

export const layers: Record<ProjectId, Look> = {
  "elektro-novateh": {
    bg: "linear-gradient(115deg, #2b2b2b, #3a1c1e 60%, #1d0305)", ink: "#ffffff", accent: "#d40000",
    parts: [
      ["accent", 3.8, 1.3, 8.8, 4.2], ["text", 29.5, 2.2, 10, 2.6], ["accent", 40.7, 1.6, 6.8, 3.7], ["text", 66, 2.2, 8.7, 2.6],
      ["accent", 3.9, 14.7, 22.7, 4.5], ["text", 3.7, 22.6, 41, 16.6, 2], ["text", 3.7, 42.4, 16.4, 3.6], ["text", 3.7, 47.2, 43, 11.4, 3],
      ["accent", 3.9, 63.8, 14.6, 7], ["card", 19.6, 63.8, 15.2, 7], ["card", 3.8, 76.2, 10, 7.2], ["card", 17.2, 76.2, 11.6, 7.2], ["text", 33, 76.4, 11.6, 5.8, 2],
      ["image", 52, 29.5, 45, 35.4], ["card", 62.9, 65.6, 21.1, 4.4],
    ],
  },
  "domen-core": {
    bg: "linear-gradient(115deg, #0a1126, #0b1430 60%, #0f1d45)", ink: "#eaf0fd", accent: "#6eacfc",
    parts: [
      ["accent", 4, 1.8, 9.6, 3], ["image", 15.6, 1.2, 4.6, 4], ["text", 77.6, 2.6, 3.6, 1.8], ["card", 82.2, 1.1, 7.6, 4.4], ["card", 90.4, 1.8, 2.4, 3], ["card", 93.4, 1.8, 2.4, 3],
      ["text", 4, 29.4, 20.6, 19.8, 2], ["text", 4, 52.4, 31, 5.6, 2], ["accent", 4, 61.6, 10.3, 5.8],
      ["card", 49, 15.4, 45, 68.4], ["image", 54.2, 31, 34.6, 22.2], ["card", 50.4, 59.6, 27, 19.6], ["text", 51.7, 61.6, 24.4, 4.6], ["text", 52, 70.6, 24, 3.6],
      ["card", 4.1, 89, 18.4, 8], ["card", 22.4, 89, 18.4, 8], ["card", 40.8, 89, 18.4, 8], ["card", 59.2, 89, 18.4, 8], ["card", 77.6, 89, 18.4, 8],
    ],
  },
  studyos: {
    bg: "#eef2fe", ink: "#24324f", accent: "#2563eb",
    parts: [
      ["accent", 1, 2, 9.6, 4.1], ["card", 0.6, 8.2, 14, 4], ["accent", 0.6, 13.8, 14, 3.7], ["accent", 0.6, 20.8, 14, 4],
      ["text", 1.2, 25, 8, 23.2, 6], ["text", 1.2, 52.4, 9, 34.6, 9], ["text", 18, 3.8, 21, 4.4], ["card", 18, 8.2, 14.8, 2.9],
      ["card", 18, 12.7, 17.5, 15.7], ["card", 36.3, 12.7, 17.5, 15.7], ["card", 54.6, 12.7, 17.5, 15.7], ["card", 72.9, 12.7, 17.5, 15.7],
      ["image", 18, 30, 35.8, 33.2], ["card", 54.6, 30, 35.8, 33.2], ["card", 18, 64.9, 35.8, 14.4], ["card", 54.6, 64.9, 35.8, 14.4],
      ["card", 18, 80.9, 35.8, 18], ["card", 54.6, 80.9, 35.8, 18], ["card", 91.8, 1.4, 6.8, 5.6],
      ["accent", 94.6, 78.1, 3.9, 6], ["accent", 94.6, 84.7, 3.9, 6], ["accent", 94.6, 91.4, 3.9, 6],
    ],
  },
  "qr-generator": {
    bg: "linear-gradient(115deg, #130c0c, #1c1010 45%, #3a0a0a)", ink: "#ffe9e9", accent: "#d40000",
    parts: [
      ["accent", 1.9, 1.6, 2.4, 3.8], ["text", 5, 2.2, 10.8, 2.4], ["accent", 86.1, 2.2, 4.8, 2.4], ["text", 92.7, 2.2, 5.5, 2.4],
      ["text", 1.9, 31.6, 12.5, 3.6], ["text", 1.9, 36.4, 24.2, 5, 2], ["text", 1.9, 44.2, 8, 2], ["card", 1.9, 47.3, 25.2, 5.5], ["accent", 2.2, 47.9, 8.2, 4.4],
      ["text", 1.9, 55.3, 7, 2], ["card", 1.9, 58.4, 25.2, 5.2], ["accent", 1.9, 65.9, 25.2, 5.8],
      ["card", 29.1, 17.4, 9.7, 25], ["card", 29.1, 60.8, 9.7, 24.6], ["card", 90.4, 17.4, 9.6, 25], ["card", 90.4, 60.8, 9.6, 24.6],
      ["card", 43, 12.4, 43, 77.8], ["image", 47.4, 19.2, 34.3, 55], ["text", 47.1, 78, 34.8, 3], ["text", 53.5, 82.4, 22, 2.4],
    ],
  },
};
