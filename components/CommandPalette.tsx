"use client";

// Ctrl + K (na Macu Cmd + K) odpre iskalnik. Okno se naloži šele ob prvi rabi.
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { palette } from "@/lib/signals";

const PaletteDialog = dynamic(() => import("./PaletteDialog").then((m) => m.PaletteDialog), { ssr: false });

export function CommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
      e.preventDefault();
      setOpen((v) => !v);
    };
    addEventListener("keydown", onKey);
    const off = palette.on(() => setOpen(true));
    return () => {
      removeEventListener("keydown", onKey);
      off();
    };
  }, []);

  return open ? <PaletteDialog onClose={() => setOpen(false)} /> : null;
}
