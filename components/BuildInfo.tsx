// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Različica kode in dejanski čas, v katerem se je stran naložila obiskovalcu.
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { siteConfig } from "@/lib/siteConfig";
import { Branch } from "./icons";

const commit = process.env.NEXT_PUBLIC_COMMIT ?? "";

export function BuildInfo() {
  const { t } = useI18n();
  const [ms, setMs] = useState(0);

  useEffect(() => {
    const read = () => {
      const [nav] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      if (nav?.loadEventStart) setMs(Math.round(nav.loadEventStart));
    };
    if (document.readyState === "complete") read();
    else addEventListener("load", read, { once: true });
    return () => removeEventListener("load", read);
  }, []);

  return (
    <div className="build">
      <a href={siteConfig.repo} target="_blank" rel="noopener noreferrer" aria-label={`${t.footer.source}${commit && `, ${commit.slice(0, 7)}`}`}>
        <Branch /> {commit ? commit.slice(0, 7) : t.footer.source}
      </a>
      <p className="leading-6">{t.build.loaded} {ms ? `${ms} ms` : "…"}</p>
    </div>
  );
}
