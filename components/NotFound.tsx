// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// 404 kot napaka v urejevalniku: napačen naslov in popravek, ki ga lahko klikneš.
import { useEffect, useState } from "react";
import { TransitionLink } from "@/components/TransitionLink";
import { useI18n } from "@/lib/i18n";
import { splitLang } from "@/lib/langs";
import { siteConfig } from "@/lib/siteConfig";
import { suggest } from "@/lib/suggest";

// Naslov, kot ga je vpisal obiskovalec. Prava pot je znana šele v brskalniku.
function readPath() {
  let path = location.pathname;
  try {
    path = decodeURI(path);
  } catch {}
  return path.length > 60 ? `${path.slice(0, 57)}...` : path;
}

export function NotFound() {
  const { t } = useI18n();
  const n = t.notFound;
  const [path, setPath] = useState("");
  useEffect(() => setPath(readPath()), []);
  useEffect(() => {
    document.title = `${n.title} | ${siteConfig.name}`;
  }, [n]);
  const better = path && suggest(splitLang(path).path, t.nav);
  const open = t.terminal.cmds.open;

  return (
    <div className="container-px flex min-h-[80svh] flex-col justify-center py-14">
      <h1 className="text-h1 font-semibold">{n.title}</h1>
      <p className="mt-4 text-lg text-muted">{n.text}</p>

      <div className="panel mt-10 max-w-3xl">
        <div className="panel-bar"><span>{n.file}</span><span className="text-danger">{n.count}</span></div>
        <div className="diff">
          <p className="diff-old"><span className="tok-key">{open}</span>(<span className="diff-bad">&quot;{path || "/"}&quot;</span>)</p>
          <p className="diff-note text-danger">404: {n.error}</p>
          {better && (
            <TransitionLink href={better} className="diff-new">
              <span className="tok-key">{open}</span>(<span className="tok-str">&quot;{better}&quot;</span>)
            </TransitionLink>
          )}
          {better && <p className="diff-note text-muted">{n.fix}</p>}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        {better && <TransitionLink href={better} className="btn btn-primary">{n.open}</TransitionLink>}
        <TransitionLink href="/" className={`btn ${better ? "btn-ghost" : "btn-primary"}`}>{n.back}</TransitionLink>
      </div>
    </div>
  );
}
