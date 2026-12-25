// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Ime podjetja v pikah: isto pisalo kot pri logotipu ga nariše v izbrani barvi.
// Ime je skupno s predlogom strani nad njim (components/SiteBuilder.tsx).
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useI18n } from "@/lib/i18n";
import { NAME_MAX } from "@/lib/mock";
import { fit } from "@/lib/pixels";
import { useSeen } from "@/lib/useSeen";
import { Download, Pen } from "./icons";
import { PixelPen } from "./PixelPen";

const PAUSE = 450; // ms brez tipkanja, preden pisalo začne

export function PixelName({ value, sample, color, onChange }: { value: string; sample: string; color: string; onChange: (name: string) => void }) {
  const { t } = useI18n();
  const p = t.builder.pixels;
  const wanted = value.trim() || sample;
  const [text, setText] = useState(wanted);
  const [round, setRound] = useState(0);
  const [on, setOn] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  useSeen(stage, () => setOn(true));
  useEffect(() => {
    const timer = setTimeout(setText, PAUSE, wanted);
    return () => clearTimeout(timer);
  }, [wanted]);

  const own = useMemo(() => fit(text), [text]); // null: v imenu ni nobenega znaka, ki ga znam narisati
  const made = useMemo(() => own ?? fit(sample)!, [own, sample]);
  const { box, dots } = made;
  const left = Math.floor((box - made.width) / 2), top = Math.floor((box / 2 - made.height) / 2);
  const channels = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).join(" ");

  // Slika je narisana s stilom z zaslona, brez pisala in v končnem stanju.
  function save() {
    const svg = stage.current!.querySelector("svg")!;
    const size = Math.ceil(1600 / box);
    const canvas = document.createElement("canvas");
    canvas.width = box * size;
    canvas.height = (box / 2) * size;
    const g = canvas.getContext("2d")!;
    const dot = (x: number, y: number) => {
      g.beginPath();
      g.roundRect((x + 0.05) * size, (y + 0.05) * size, size * 0.9, size * 0.9, size * 0.09);
      g.fill();
    };
    g.fillStyle = "#0b0e16";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = "#121724";
    for (let y = 0; y < box / 2; y++) for (let x = 0; x < box; x++) dot(x, y);
    const tones = [0, 1, 2].map((n) => {
      const sampleDot = svg.querySelector(`.logo-${n}`);
      return sampleDot ? getComputedStyle(sampleDot).fill : color;
    });
    for (const d of dots) {
      g.fillStyle = tones[d.tone];
      dot(d.x + left, d.y + top);
    }
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement("a"), { href: url, download: `${t.builder.name}.png`.toLowerCase().replace(/\s+/g, "-") }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  return (
    <div className="builder builder-name">
      <div>
        <h3 className="text-2xl font-semibold tracking-tight">{p.title}</h3>
        <p className="mt-2 text-muted">{p.desc}</p>
        <label htmlFor="pixel-name" className="label mt-5">{t.builder.name}</label>
        <input id="pixel-name" className="field" value={value} placeholder={sample} maxLength={NAME_MAX} autoComplete="organization" onChange={(e) => onChange(e.target.value)} />
        <div className="builder-send mt-4">
          <button type="button" className="btn btn-ghost" onClick={() => { setOn(true); setText(wanted); setRound((n) => n + 1); }}><Pen /> {p.again}</button>
          <button type="button" className="btn btn-ghost" onClick={save}><Download /> {p.save}</button>
        </div>
      </div>
      <div ref={stage} className="name-stage" style={{ "--color-primary": channels } as CSSProperties} role="img" aria-label={`${p.title}: ${own ? text : sample}`}>
        <svg key={`${text} ${round}`} className={`pixels ${on ? "is-on" : ""}`} viewBox={`0 0 ${box} ${box / 2}`} style={{ "--time": `${Math.min(4, 0.8 + dots.length * 0.013).toFixed(2)}s` } as CSSProperties}>
          <defs><pattern id="name-dots" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M.14.05h.72a.09.09 0 0 1 .09.09v.72a.09.09 0 0 1-.09.09H.14a.09.09 0 0 1-.09-.09V.14A.09.09 0 0 1 .14.05z" fill="#121724" /></pattern></defs>
          <path d={`M0 0h${box}v${box / 2}H0z`} fill="url(#name-dots)" />
          <g transform={`translate(${left} ${top})`}><PixelPen dots={dots} loose /></g>
        </svg>
      </div>
    </div>
  );
}
