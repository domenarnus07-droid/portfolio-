// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Različica kode ter dejanski čas in teža, s katerima se je stran naložila
// obiskovalcu. Klik na težo pokaže, iz česa je sestavljena.
import { useEffect, useId, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { siteConfig } from "@/lib/siteConfig";
import { KINDS, kb, readLoad, type Load } from "@/lib/weight";
import { Branch, Up } from "./icons";

const commit = process.env.NEXT_PUBLIC_COMMIT ?? "";

export function BuildInfo() {
  const { t } = useI18n();
  const id = useId();
  const [load, setLoad] = useState<Load | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const read = () => void readLoad().then(setLoad);
    if (document.readyState === "complete") read();
    else addEventListener("load", read, { once: true });
    return () => removeEventListener("load", read);
  }, []);

  const biggest = load ? Math.max(...KINDS.map((k) => load.parts[k])) : 0;

  return (
    <div className="build">
      <a href={siteConfig.repo} target="_blank" rel="noopener noreferrer" aria-label={`${t.footer.source}${commit && `, ${commit.slice(0, 7)}`}`}>
        <Branch /> {commit ? commit.slice(0, 7) : t.footer.source}
      </a>
      <p className="leading-6">{t.build.loaded} {load ? `${load.ms} ms` : "…"}</p>
      <button type="button" className="weight" aria-expanded={open} aria-controls={id} disabled={!load?.total} onClick={() => setOpen(!open)}>
        {t.build.weight} {load?.total ? kb(load.total) : "…"} <Up />
      </button>
      {/* Na dnu zaslona bi vrstice ostale skrite pod robom. */}
      <div id={id} className={`weight-parts ${open ? "is-open" : ""}`}
        onTransitionEnd={(e) => open && e.target === e.currentTarget && e.currentTarget.scrollIntoView({ block: "nearest" })}>
        <dl>
          {KINDS.map((k) => (
            <div key={k}>
              <dt>{t.build.parts[k]}</dt>
              <dd>
                <span className="weight-bar" style={{ transform: `scaleX(${load && biggest ? load.parts[k] / biggest : 0})` }} />
                <span className="weight-size">{load ? kb(load.parts[k]) : ""}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
