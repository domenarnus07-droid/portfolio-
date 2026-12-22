"use client";

import { usePathname } from "next/navigation";
import { navLinks, siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { Up } from "./icons";

export function Footer() {
  const { t } = useI18n();
  const base = usePathname() === "/" ? "" : "/";
  return (
    <footer className="border-t border-border">
      <div className="container-px flex flex-col gap-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted">© {new Date().getFullYear()} {siteConfig.name}. {t.footer.rights}</p>
        <nav aria-label={t.footer.nav}>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {navLinks.map((l) => (
              <li key={l.id}><a href={`${base}#${l.id}`} className="text-muted hover:text-fg">{t.nav[l.key]}</a></li>
            ))}
            <li><a href="#top" className="inline-flex items-center gap-1.5 text-muted hover:text-fg">{t.footer.top} <Up /></a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
