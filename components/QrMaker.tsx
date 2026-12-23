// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// QR koda v živo na strani projekta QR Generator. Vse se zgodi v brskalniku.
import { useEffect, useMemo, useRef, useState } from "react";
import { assemble } from "@/lib/assemble";
import { useI18n } from "@/lib/i18n";
import { KINDS, QUIET, content, matrix, toPath, toSvg, type Kind, type Matrix } from "@/lib/qr";
import { siteConfig } from "@/lib/siteConfig";
import { useSeen } from "@/lib/useSeen";

// Dokler je polje prazno, koda pelje na moje podatke.
const SAMPLE: Record<Kind, string> = { url: siteConfig.url, tel: siteConfig.phoneHref.slice(4), mail: siteConfig.email };
const INPUT = {
  url: { type: "text", inputMode: "url", autoComplete: "url" },
  tel: { type: "tel", inputMode: "tel", autoComplete: "tel" },
  mail: { type: "email", inputMode: "email", autoComplete: "email" },
} as const;

function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function savePng(m: Matrix) {
  const side = m.length + 2 * QUIET;
  const scale = Math.ceil(1200 / side);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side * scale;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.scale(scale, scale);
  g.fillStyle = "#000";
  g.fill(new Path2D(toPath(m)));
  canvas.toBlob((blob) => blob && save(blob, "qr-koda.png"));
}

export function QrMaker() {
  const { t } = useI18n();
  const q = t.qr;
  const [kind, setKind] = useState<Kind>("url");
  const [values, setValues] = useState<Record<Kind, string>>({ url: "", tel: "", mail: "" });
  const value = values[kind];
  const made = content(kind, value || SAMPLE[kind]);

  // Ob napačnem vnosu ostane zadnja veljavna koda.
  const last = useRef(made!);
  if (made) last.current = made;
  const data = last.current;
  const m = useMemo(() => matrix(data), [data]);

  // Polja, ki so ostala enaka, mirujejo, nova se prikažejo mehko.
  const shown = useRef<{ now: Matrix; before: Matrix | null }>({ now: m, before: null });
  if (shown.current.now !== m) shown.current = { now: m, before: shown.current.now };
  const before = shown.current.before;
  const same = (x: number, y: number) => before?.length === m.length && before[y][x];
  const side = m.length + 2 * QUIET;

  // Prvič se koda sestavi pred očmi; vnos med letom animacijo takoj konča.
  const out = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLCanvasElement>(null);
  const [built, setBuilt] = useState(false);
  const land = useRef<() => void>(undefined);
  useSeen(out, () => {
    const code = out.current?.querySelector("svg");
    if (!air.current || !code) return setBuilt(true);
    return (land.current = assemble(air.current, code, m, () => setBuilt(true)));
  });
  useEffect(() => () => land.current?.(), [m]);

  return (
    <section className="qr mt-14" aria-labelledby="qr-title">
      <div>
        <h2 id="qr-title" className="heading text-h2">{q.title}</h2>
        <p className="mt-4 max-w-xl text-lg text-muted">{q.desc}</p>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label={q.kind}>
          {KINDS.map((k) => (
            <button key={k} type="button" className="chip" aria-pressed={k === kind} onClick={() => setKind(k)}>{q.kinds[k]}</button>
          ))}
        </div>
        <label htmlFor="qr-value" className="label mt-6">{q.labels[kind]}</label>
        <input key={kind} id="qr-value" {...INPUT[kind]} className="field" maxLength={300} spellCheck={false} autoCapitalize="none"
          placeholder={SAMPLE[kind]} value={value} aria-invalid={!made} aria-describedby="qr-note"
          onChange={(e) => setValues((v) => ({ ...v, [kind]: e.target.value }))} />
        <p id="qr-note" role="status" className={`mt-2 text-sm ${made ? "text-muted" : "text-danger"}`}>{made ? q.scan : q.errors[kind]}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" disabled={!made} onClick={() => savePng(m)}>{q.save} PNG</button>
          <button type="button" className="btn btn-ghost" disabled={!made} onClick={() => save(new Blob([toSvg(m)], { type: "image/svg+xml" }), "qr-koda.svg")}>{q.save} SVG</button>
        </div>
      </div>

      <div ref={out} className={`qr-out ${made ? "" : "is-old"} ${built ? "is-built" : ""}`}>
      <figure className="panel">
        <svg viewBox={`0 0 ${side} ${side}`} shapeRendering="crispEdges" role="img" aria-label={`${q.alt}: ${data}`}>
          <path d={toPath(m, same)} />
          <path key={data} className={before ? "qr-new" : undefined} d={toPath(m, (x, y) => !same(x, y))} />
        </svg>
        <figcaption className="panel-bar"><span className="truncate">{data}</span><span className="shrink-0">{m.length} × {m.length}</span></figcaption>
      </figure>
      {!built && <canvas ref={air} aria-hidden="true" />}
      </div>
    </section>
  );
}
