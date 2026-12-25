// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Okras se naloži šele, ko je stran že prikazana, da ne upočasni odpiranja.
import { useEffect, useState, type ComponentType } from "react";

const PARTS = {
  code: () => import("./CodeField").then((m) => m.CodeField),
  git: () => import("./GitLine").then((m) => m.GitLine),
  pen: () => import("./PenTrail").then((m) => m.PenTrail),
  snow: () => import("./CodeSnow").then((m) => m.CodeSnow),
};

export function AfterLoad({ part }: { part: keyof typeof PARTS }) {
  const [Part, setPart] = useState<ComponentType | null>(null);
  useEffect(() => {
    let alive = true;
    const start = () => void PARTS[part]().then((c) => { if (alive) setPart(() => c); }, () => {});
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => {
      alive = false;
      removeEventListener("load", start);
    };
  }, [part]);
  return Part && <Part />;
}
