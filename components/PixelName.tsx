// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Ime podjetja v pikah: isto pisalo kot pri logotipu ga nariše v izbrani obliki in barvi,
// obiskovalec pa v mrežo doda svoj znak. Slika gre v datoteko ali k povpraševanju.
// Ime in barva sta skupna s predlogom strani nad njim (components/SiteBuilder.tsx).
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { COLORS, NAME_MAX } from "@/lib/mock";
import { INK, SHAPES, inks, shapeAt, toPng, toSvg, type Art, type Shape } from "@/lib/nameArt";
import { draw, fit, type Dot } from "@/lib/pixels";
import { useNear } from "@/lib/near";
import { askFor } from "@/lib/prefill";
import { useSeen } from "@/lib/useSeen";
import { Close, Download, Pen } from "./icons";
import { PixelPen } from "./PixelPen";

const PAUSE = 450; // ms brez tipkanja, preden pisalo začne

function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type Props = { value: string; sample: string; color: keyof typeof COLORS; swatches: ReactNode; onChange: (name: string) => void };

export function PixelName({ value, sample, color, swatches, onChange }: Props) {
  const { t } = useI18n();
  const p = t.builder.pixels;
  const wanted = value.trim() || sample;
  const [text, setText] = useState(wanted);
  const [round, setRound] = useState(0);
  const [on, setOn] = useState(false);
  const [shape, setShape] = useState<Shape>("square");
  const [own, setOwn] = useState<Record<string, boolean>>({}); // pike, ki jih je obiskovalec prižgal ali ugasnil
  const stage = useRef<HTMLDivElement>(null);
  const paint = useRef<{ lit: boolean; last: string } | null>(null);
  const near = useNear(stage);
  useSeen(stage, () => setOn(true));
  useEffect(() => {
    const timer = setTimeout(setText, PAUSE, wanted);
    return () => clearTimeout(timer);
  }, [wanted]);
  useEffect(() => setOwn({}), [text]);

  const known = useMemo(() => fit(text), [text]); // null: v imenu ni nobenega znaka, ki ga znam narisati
  const made = useMemo(() => known ?? fit(sample)!, [known, sample]);
  const name = known ? text : sample;
  const { width, height } = made.box;
  const top = Math.floor((height - made.height) / 2);
  const written = useMemo(() => {
    const left = Math.floor((width - made.width) / 2);
    return made.dots.map((d): Dot => ({ ...d, x: d.x + left, y: d.y + top }));
  }, [made, width, top]);
  const letters = useMemo(() => new Set(written.map((d) => `${d.x} ${d.y}`)), [written]);
  const added = Object.keys(own).filter((k) => own[k]).map((k): Dot => {
    const [x, y] = k.split(" ").map(Number);
    return { x, y, tone: 1 };
  });

  const time = `${Math.min(4, 0.8 + written.length * 0.013).toFixed(2)}s`;
  const [strong, light] = COLORS[color];
  const colors = inks(COLORS[color]);
  const at = shapeAt[shape];
  const art = (): Art => ({ width, height, top, tall: made.height, shape, colors, dots: [...written.filter((d) => own[`${d.x} ${d.y}`] !== false), ...added] });
  const file = (end: string) => `${name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "logo"}.${end}`;
  const merged = written.filter((d) => own[`${d.x} ${d.y}`] !== false);

  function savePng() {
    void toPng(art()).then((blob) => blob && saveFile(blob, file("png")));
  }
  function attach() {
    void toPng(art()).then((blob) => askFor({ what: "stran", note: `${p.note}: ${name}.`, file: blob ? new File([blob], file("png"), { type: "image/png" }) : undefined }));
  }

  // Z miško se riše s potegom, na telefonu z dotikom, da poteg še vedno premika stran.
  function cell(e: PointerEvent) {
    const r = stage.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * width), y = Math.floor(((e.clientY - r.top) / r.height) * height);
    return x < 0 || y < 0 || x >= width || y >= height ? "" : `${x} ${y}`;
  }
  const lit = (k: string) => own[k] ?? letters.has(k);
  function put(k: string, value: boolean) {
    setOwn(({ [k]: _, ...rest }) => (value === letters.has(k) ? rest : { ...rest, [k]: value }));
  }
  function start(e: PointerEvent) {
    const k = cell(e);
    if (!k || e.button !== 0) return;
    paint.current = { lit: !lit(k), last: k };
    if (e.pointerType !== "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    put(k, !lit(k));
  }
  function move(e: PointerEvent) {
    if (!paint.current || e.pointerType !== "mouse") return;
    const k = cell(e);
    if (!k || k === paint.current.last) return;
    paint.current.last = k;
    put(k, paint.current.lit);
  }
  function stop(e: PointerEvent) {
    if (paint.current && e.pointerType !== "mouse" && cell(e) === paint.current.last) put(paint.current.last, paint.current.lit);
    paint.current = null;
  }

  // Majhni primeri uporabe: vizitka, zavihek in ikona na telefonu.
  const initials = draw([[...name.split(/\s+/).map((w) => w.match(/[\p{L}\p{N}]/u)?.[0] ?? "").join("")].slice(0, 2).join("")]);
  const small = (d: { dots: Dot[]; width: number; height: number }, fill: string) => (
    <svg viewBox={`0 0 ${d.width} ${d.height}`} fill={fill}><path d={d.dots.map((x) => at(x.x, x.y)).join("")} /></svg>
  );

  return (
    <div className="builder builder-name" style={{ "--accent": light, "--strong": strong } as CSSProperties}>
      <div className="builder-form">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight">{p.title}</h3>
          <p className="mt-2 text-muted">{p.desc}</p>
        </div>
        <div>
          <label htmlFor="pixel-name" className="label">{t.builder.name}</label>
          <input id="pixel-name" className="field" value={value} placeholder={sample} maxLength={NAME_MAX} autoComplete="organization" spellCheck={false} onChange={(e) => onChange(e.target.value)} />
        </div>
        <div role="group" aria-labelledby="pixel-shape">
          <span id="pixel-shape" className="label">{p.shape}</span>
          <div className="segment">
            {SHAPES.map((s) => (
              <button key={s} type="button" aria-pressed={shape === s} onClick={() => setShape(s)}>
                <svg viewBox="0 0 1 1" fill="currentColor" aria-hidden="true"><path d={shapeAt[s](0, 0)} /></svg> {p.shapes[s]}
              </button>
            ))}
          </div>
        </div>
        {swatches}
        <div className="grid gap-2">
          <a href="#contact" className="btn btn-primary min-h-12" onClick={attach}>{p.attach}</a>
          <div className="builder-send">
            <button type="button" className="btn btn-ghost" onClick={savePng}><Download /> {p.save} PNG</button>
            <button type="button" className="btn btn-ghost" onClick={() => saveFile(new Blob([toSvg(art(), false)], { type: "image/svg+xml" }), file("svg"))}><Download /> {p.save} SVG</button>
          </div>
        </div>
      </div>

      <div className="name-view">
        <div className="panel-bar">
          <span className="truncate">{file("svg")}</span>
          <span className="flex shrink-0 gap-5">
            {Object.keys(own).length > 0 && <button type="button" aria-label={p.clear} title={p.clear} onClick={() => setOwn({})}><Close /> <span className="max-sm:hidden">{p.clear}</span></button>}
            <button type="button" onClick={() => { setOn(true); setText(wanted); setRound((r) => r + 1); }}><Pen /> {p.again}</button>
          </span>
        </div>
        <div ref={stage} className="name-stage" role="img" aria-label={`${p.title}: ${name}`} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={() => { paint.current = null; }}>
          {near && <><svg className="name-grid" viewBox={`0 0 ${width} ${height}`}>
            <defs><pattern id="name-dots" width="1" height="1" patternUnits="userSpaceOnUse"><path d={at(0, 0)} /></pattern></defs>
            <path d={`M0 0h${width}v${height}H0z`} fill="url(#name-dots)" />
          </svg>
          {/* Sij je svoja plast, da ga brskalnik med risanjem in drsenjem ne računa znova. */}
          <svg key={`glow ${text} ${round}`} className={`name-glow ${on ? "is-on" : ""}`} viewBox={`0 0 ${width} ${height}`} style={{ "--time": time } as CSSProperties}>
            <path d={[...merged, ...added].map((d) => at(d.x, d.y)).join("")} />
          </svg>
          <svg key={`${text} ${round}`} className={`pixels ${on ? "is-on" : ""}`} viewBox={`0 0 ${width} ${height}`} style={{ "--time": time } as CSSProperties}>
            <defs><linearGradient id="name-ink" gradientUnits="userSpaceOnUse" x1="0" y1={top} x2="0" y2={top + made.height}>{colors.map((c, i) => <stop key={i} offset={i / 2} stopColor={c} />)}</linearGradient></defs>
            <PixelPen dots={written} shape={at} />
            {Object.keys(own).filter((k) => !own[k]).map((k) => {
              const [x, y] = k.split(" ").map(Number);
              return <g key={k}><path d={`M${x} ${y}h1v1h-1z`} fill={INK} /><path className="name-off" d={at(x, y)} /></g>;
            })}
            <g className="name-own">{added.map((d) => <path key={`${d.x} ${d.y}`} d={at(d.x, d.y)} />)}</g>
          </svg></>}
        </div>
        <div className="name-uses" aria-hidden="true">
          {near && <><div className="use-card"><div>{small(made, strong)}<i /><i /></div></div>
          <div className="use-tab"><div><span>{small(initials, light)}</span><b>{name}</b></div><p /></div>
          <div className="use-app"><div>{small(initials, "#fff")}</div></div></>}
        </div>
      </div>
    </div>
  );
}
