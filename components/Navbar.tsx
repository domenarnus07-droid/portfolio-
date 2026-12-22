"use client";

// Glava strani: logotip, iskalnik ukazov, jezik, tema in meni na ožjem zaslonu.
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { palette } from "@/lib/signals";
import { ChatButton } from "./ChatButton";
import { FileTree } from "./FileTree";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { TransitionLink } from "./TransitionLink";
import { Close, Menu, Search } from "./icons";

export function Navbar() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [mac, setMac] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.userAgent)), []);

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
      <div className="flex h-16 items-center">
        <div className="flex h-full shrink-0 items-center pl-5 xl:w-[--side] xl:border-r xl:border-border">
          <TransitionLink href="/" aria-label={`Domen Arnuš, ${t.nav.home}`}><Logo /></TransitionLink>
        </div>
        <div className="flex flex-1 items-center justify-end gap-2 pr-5 sm:gap-4 md:pl-8 xl:px-[clamp(1.25rem,4vw,6rem)]">
          <button type="button" onClick={palette.send} className="search mr-auto hidden md:flex">
            <Search /> {t.nav.search} <kbd>{mac ? "⌘ K" : "Ctrl K"}</kbd>
          </button>
          <button type="button" onClick={palette.send} aria-label={t.nav.search} className="icon-btn md:hidden"><Search /></button>
          <div className="hidden sm:block"><LanguageSwitcher /></div>
          <ThemeToggle />
          <button ref={menuButton} type="button" aria-label={open ? t.nav.close : t.nav.open} aria-expanded={open}
            aria-controls="mobile-menu" onClick={() => setOpen((v) => !v)} className="icon-btn xl:hidden">
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-menu" className="mobile-menu xl:hidden">
          <FileTree onPick={() => setOpen(false)} />
          <ChatButton onPick={() => setOpen(false)} />
          <div className="border-t border-border px-3 py-2 sm:hidden"><LanguageSwitcher /></div>
        </div>
      )}
    </header>
  );
}
