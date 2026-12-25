// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Stran v plasteh: drsnik razpre posnetek projekta v prostoru na kodo, obliko in vsebino.
// Vse tri ravnine se narišejo vnaprej (lib/near.ts), drsnik spreminja samo transform in
// prosojnost. Ko pride v vidno polje, se enkrat razpre samo. Klik na ime osvetli eno plast.
import { memo, useId, useLayoutEffect, useRef, useState } from "react";
import { layers, type Look, type Part } from "@/data/layers";
import type { ProjectId } from "@/data/projects";
import { xray } from "@/data/xray";
import { useI18n } from "@/lib/i18n";
import { useNear } from "@/lib/near";
import { tokens } from "@/lib/tokens";
import { useSeen } from "@/lib/useSeen";
import { reducedMotion } from "@/lib/viewTransition";
import { Img } from "./Img";

const ORDER = ["content", "shape", "code"] as const;
type Name = (typeof ORDER)[number];

const TURN = { x: -4, y: 38 }; // zasuk odprtega sklada v stopinjah
const GAP = 43; // razmik med plastmi v odstotkih širine odra
const SHRINK = 0.2; // odprt sklad je manjši, da ostane cel v okvirju
const OPENING = 1700; // ms

const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
const part = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)));

// Oblika brez vsebine: vrstice, gumbi, okvirji in prostor za slike.
function Shape({ look }: { look: Look }) {
  const box = ([kind, x, y, w, h, lines = 1]: Part, i: number) => {
    const at = { x: x * 1.6, y, width: w * 1.6, height: h };
    if (kind === "text") {
      const row = h / lines;
      const thick = Math.min(row * 0.62, 6);
      return Array.from({ length: lines }, (_, n) => (
        <rect key={`${i}-${n}`} x={at.x} y={y + row * n + (row - thick) / 2} height={thick} rx={thick / 2.6} fill={look.ink} opacity=".34"
          width={at.width * (lines > 1 ? [1, 0.9, 0.72, 0.84][n % 4] : 1)} />
      ));
    }
    const round = Math.min(1.8, h / 3);
    if (kind === "accent") return <rect key={i} {...at} rx={round} fill={look.accent} opacity=".9" />;
    return (
      <g key={i} fill="none" stroke={look.ink} strokeOpacity=".5" strokeWidth=".3">
        <rect {...at} rx={round} fill={look.ink} fillOpacity=".07" />
        {kind === "image" && <path strokeOpacity=".28" d={`M${at.x + 0.6} ${y + 0.6}l${at.width - 1.2} ${h - 1.2}m0 ${1.2 - h}l${1.2 - at.width} ${h - 1.2}`} />}
      </g>
    );
  };
  return <svg viewBox="0 0 160 100" className="h-full w-full">{look.parts.map(box)}</svg>;
}

function Code({ id }: { id: ProjectId }) {
  return (
    <code>
      {xray[id].join("\n\n").split("\n").map((line, i) => (
        <span key={i} className="layer-line">
          {tokens(line).map((t, j) => <span key={j} style={{ color: `var(${t.color})` }}>{t.text}</span>)}
        </span>
      ))}
    </code>
  );
}

const Planes = memo(function Planes({ id, cover, title }: { id: ProjectId; cover: string; title: string }) {
  const { t } = useI18n();
  const clip = useId();
  const look = layers[id];
  const sizes = "92vw"; // ista datoteka kot na vrhu strani, zato ni novega prenosa
  return (
    <>
      <div className="layer" data-layer="code">
        <b className="layer-name" aria-hidden="true">{t.layers.names.code}</b>
        <div className="dark layer-face layer-code" aria-hidden="true"><Code id={id} /></div>
      </div>
      <div className="layer" data-layer="shape">
        <b className="layer-name" aria-hidden="true">{t.layers.names.shape}</b>
        <div className="layer-face" style={{ background: look.bg }} aria-hidden="true"><Shape look={look} /></div>
      </div>
      <div className="layer" data-layer="content">
        <b className="layer-name" aria-hidden="true">{t.layers.names.content}</b>
        <svg className="absolute h-0 w-0" aria-hidden="true">
          <clipPath id={clip} clipPathUnits="objectBoundingBox">
            {look.parts.map(([, x, y, w, h], i) => <rect key={i} x={x / 100} y={y / 100} width={w / 100} height={h / 100} rx=".006" ry=".0096" />)}
          </clipPath>
        </svg>
        {/* Izrezani deli lebdijo nad obliko, cel posnetek pred njimi se ob odpiranju umakne. */}
        <div className="layer-face layer-cut" style={{ clipPath: `url(#${clip})` }}><Img src={cover} alt="" now sizes={sizes} /></div>
        <svg viewBox="0 0 160 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {look.parts.map(([, x, y, w, h], i) => <rect key={i} x={x * 1.6} y={y} width={w * 1.6} height={h} rx=".96" fill="none" stroke={look.ink} strokeOpacity=".32" strokeWidth=".22" />)}
        </svg>
        <div className="layer-face" data-whole><Img src={cover} alt={title} now sizes={sizes} /></div>
      </div>
    </>
  );
});

export function Layers({ id, cover, title }: { id: ProjectId; cover: string; title: string }) {
  const { t } = useI18n();
  const stage = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const frame = useRef(0);
  const near = useNear(stage);
  const [only, setOnly] = useState<Name | null>(null);

  function place(p: number) {
    const el = stack.current;
    if (!el) return;
    const shift = `${(-1.7 * p).toFixed(3)}cqw`; // bližnja plast je zaradi perspektive večja
    el.style.transform = `translate(${shift}, ${shift}) perspective(240cqw) rotateX(${(TURN.x * p).toFixed(2)}deg) rotateY(${(TURN.y * p).toFixed(2)}deg) scale3d(${Array(3).fill((1 - SHRINK * p).toFixed(4)).join()})`;
    el.querySelectorAll<HTMLElement>("[data-layer]").forEach((plane, i) => {
      plane.style.transform = `translateZ(${((i - 1) * (GAP * p + 0.05)).toFixed(3)}cqw)`;
      (plane.firstElementChild as HTMLElement).style.opacity = String(part(p, 0.45, 0.8));
    });
    el.querySelector<HTMLElement>("[data-whole]")!.style.opacity = String(1 - part(p, 0.08, 0.5));
  }

  function openTo(goal: number, time: number) {
    const input = range.current!;
    const from = Number(input.value) / 100;
    const start = performance.now();
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(function step(now) {
      const at = Math.min(1, Math.max(0, (now - start) / time));
      const p = from + (goal - from) * ease(at);
      input.value = String(p * 100);
      place(p);
      if (at < 1) frame.current = requestAnimationFrame(step);
    });
  }

  // Ob omejenem gibanju je sklad odprt takoj, sicer čaka zaprt.
  useLayoutEffect(() => {
    if (!near) return;
    if (reducedMotion()) range.current!.value = "100";
    place(Number(range.current!.value) / 100);
  }, [near]);

  useSeen(stage, () => {
    if (range.current!.value === "0") openTo(1, OPENING);
    return () => cancelAnimationFrame(frame.current);
  }, 0.7);

  function pick(name: Name) {
    const next = only === name ? null : name;
    setOnly(next);
    if (!next || Number(range.current!.value) >= 60) return;
    if (reducedMotion()) {
      range.current!.value = "100";
      place(1);
    } else openTo(1, 700);
  }

  return (
    <div className="layers">
      <div className="layers-view">
        <div ref={stage} className="layers-stage">
          <div ref={stack} className="layers-stack" data-only={only ?? undefined}>{near && <Planes id={id} cover={cover} title={title} />}</div>
        </div>
        <label className="layers-range">
          <span>{t.layers.closed}</span>
          <input ref={range} type="range" min={0} max={100} step="any" defaultValue={0} aria-label={t.layers.slider}
            onChange={(e) => {
              cancelAnimationFrame(frame.current);
              place(Number(e.target.value) / 100);
            }} />
          <span>{t.layers.open}</span>
        </label>
      </div>
      <ul className="layers-list">
        {ORDER.map((name) => (
          <li key={name}>
            <button type="button" aria-pressed={only === name} onClick={() => pick(name)}>
              <b>{t.layers.names[name]}</b>
              <span>{t.layers.text[name]}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
