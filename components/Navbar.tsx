// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Glava na telefonu in tablici. Na širokem zaslonu je vse v stranskem stolpcu.
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { FileTree } from "./FileTree";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { TransitionLink } from "./TransitionLink";
import { Close, Menu } from "./icons";

export function Navbar() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="container-px flex h-16 items-center gap-2 sm:gap-4">
        <TransitionLink href="/" aria-label={`Domen Arnuš, ${t.nav.home}`} className="mr-auto"><Logo /></TransitionLink>
        <div className="hidden sm:block"><LanguageSwitcher /></div>
        <ThemeToggle />
        <button ref={menuButton} type="button" aria-label={open ? t.nav.close : t.nav.open} aria-expanded={open}
          aria-controls="mobile-menu" onClick={() => setOpen((v) => !v)} className="icon-btn">
          {open ? <Close /> : <Menu />}
        </button>
      </div>
      {open && (
        <div id="mobile-menu" className="mobile-menu">
          <FileTree onPick={() => setOpen(false)} />
          <div className="border-t border-border px-3 py-2 sm:hidden"><LanguageSwitcher /></div>
        </div>
      )}
    </header>
  );
}
