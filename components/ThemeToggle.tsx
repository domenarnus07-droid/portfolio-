"use client";

// Preklop med temno in svetlo temo z mehkim prehodom.
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { useI18n } from "@/lib/i18n";
import { withTransition } from "@/lib/viewTransition";
import { Moon, Sun } from "./icons";

export function useThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  return () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    withTransition(() => {
      // Razred zamenjamo takoj, da ga prehod ujame; next-themes ga nato potrdi.
      document.documentElement.classList.toggle("dark", next === "dark");
      flushSync(() => setTheme(next));
    });
  };
}

export function ThemeToggle() {
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const toggle = useThemeSwitch();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = !mounted || resolvedTheme === "dark";

  return (
    <button type="button" onClick={toggle} aria-label={dark ? t.nav.toLight : t.nav.toDark} className="icon-btn">
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
