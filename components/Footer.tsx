"use client";

// Noga kot vrstica stanja v urejevalniku: zadnja sprememba kode in pot na vrh.
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { GitHub, Up } from "./icons";

const commit = process.env.NEXT_PUBLIC_COMMIT ?? "";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="status">
      <div className="container-px flex flex-wrap items-center justify-between gap-x-8">
        <a href={siteConfig.repo} target="_blank" rel="noopener noreferrer">
          <GitHub /> {t.footer.source}{commit && ` @ ${commit.slice(0, 7)}`}
        </a>
        <div className="flex flex-wrap items-center gap-x-8">
          <span>© {new Date().getFullYear()} {siteConfig.name}</span>
          <a href="#top">{t.footer.top} <Up /></a>
        </div>
      </div>
    </footer>
  );
}
