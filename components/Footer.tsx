// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n";
import { BuildInfo } from "./BuildInfo";
import { Signature } from "./Signature";
import { TransitionLink } from "./TransitionLink";
import { Up } from "./icons";

// Stran je zgrajena vnaprej, zato se letnica gradnje v brskalniku popravi na trenutno.
const useYear = () => useSyncExternalStore(() => () => {}, () => String(new Date().getFullYear()), () => process.env.NEXT_PUBLIC_YEAR);

export function Footer() {
  const { t } = useI18n();
  const year = useYear();
  return (
    <footer className="border-t border-border">
      <div className="container-px flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5 text-sm text-muted">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">© {year} <Signature /> {t.footer.rights}</p>
        {/* Na širokem zaslonu je to že v stranskem stolpcu. */}
        <div className="order-last w-full sm:order-none sm:w-auto xl:hidden"><BuildInfo /></div>
        <div className="flex items-center gap-6">
          <TransitionLink href="/zasebnost" className="inline-flex min-h-11 items-center hover:text-fg">{t.privacy.title}</TransitionLink>
          <a href="#top" className="inline-flex min-h-11 items-center gap-1.5 hover:text-fg">{t.footer.top} <Up /></a>
        </div>
      </div>
    </footer>
  );
}
