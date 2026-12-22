"use client";

// Stranski stolpec na širokem zaslonu: logotip, drevo datotek, jezik, tema.
import { useI18n } from "@/lib/i18n";
import { BuildInfo } from "./BuildInfo";
import { FileTree } from "./FileTree";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { TransitionLink } from "./TransitionLink";

export function Sidebar() {
  const { t } = useI18n();
  return (
    <aside className="side">
      <TransitionLink href="/" aria-label={`Domen Arnuš, ${t.nav.home}`} className="px-5 pb-3 pt-6"><Logo /></TransitionLink>
      <FileTree />
      <div className="mt-auto px-5 pb-5">
        <div className="-ml-2.5 flex items-center justify-between pb-3"><LanguageSwitcher /><ThemeToggle /></div>
        <BuildInfo />
      </div>
    </aside>
  );
}
