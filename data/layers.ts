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
    bg: "linear-gradient(115deg, #0c1836, #0d1526 55%, #2b1c14)", ink: "#dfe8fb", accent: "#2f66ff",
    parts: [
      ["accent", 1, 1.6, 11.2, 4.8], ["card", 12.9, 1.2, 8.4, 5.1], ["card", 76.1, 1.3, 5.5, 5], ["accent", 82, 1.3, 7.2, 5], ["card", 89.6, 1.3, 8.6, 5],
      ["text", 7.3, 18.6, 10.8, 2.8], ["text", 5.4, 21.8, 52.4, 12.8, 2], ["text", 5.4, 36.7, 49, 5.8, 2],
      ["card", 5.6, 43.7, 9.1, 4], ["card", 15, 43.7, 12.1, 4], ["card", 27.4, 43.7, 7.9, 4], ["accent", 5.6, 49.6, 8.7, 5.6], ["card", 14.9, 49.6, 10.1, 5.6],
      ["card", 62.3, 18.3, 31.1, 11.2], ["card", 62.3, 30.4, 31.1, 11.2], ["card", 62.3, 42.6, 31.1, 11.2],
      ["text", 5.7, 64.4, 9.6, 2.6], ["text", 3.9, 68, 65.2, 5],
      ["image", 4.1, 74.4, 22.3, 24.6], ["image", 27.3, 74.4, 22.3, 24.6], ["image", 50.4, 74.4, 22.4, 24.6], ["image", 73.6, 74.4, 22.3, 24.6],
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
    bg: "radial-gradient(circle at 50% 30%, #3a0204, #150909 70%)", ink: "#ffe9e9", accent: "#d40000",
    parts: [
      ["accent", 48.2, 13.2, 3.6, 6.4], ["text", 40.6, 19.6, 18.8, 3.8], ["text", 44, 23.8, 12, 2], ["accent", 48, 28, 4, 1],
      ["image", 37.1, 31.5, 25.8, 41.2], ["text", 40.1, 75.1, 19.8, 3.6], ["accent", 42.1, 81.1, 15.8, 5.6],
    ],
  },
};
