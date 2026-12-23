// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Preklop med temno in svetlo temo s prehodom, ki novo temo izpiše po vrsticah.
import { useI18n } from "@/lib/i18n";
import { switchTheme, useTheme } from "@/lib/theme";
import { Moon, Sun } from "./icons";

export function ThemeToggle() {
  const { t } = useI18n();
  const dark = useTheme() === "dark";
  return (
    <button type="button" onClick={switchTheme} aria-label={dark ? t.nav.toLight : t.nav.toDark} className="icon-btn">
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
