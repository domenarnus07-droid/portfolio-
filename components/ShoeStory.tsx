// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Kako nastane 3D superga: drsnik jo pelje od mreže prek gladkega modela do končne.
// Prizor (lib/shoe3d.ts) se naloži, ko je blizu zaslona, in se ob prihodu enkrat odpelje sam.
// Kjer 3D ni na voljo, razdelka ni.
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useNear } from "@/lib/near";
import type { Shoe } from "@/lib/shoe3d";
import { useSeen } from "@/lib/useSeen";
import { reducedMotion } from "@/lib/viewTransition";

const STEPS = ["mesh", "model", "final"] as const;
const PLAY = 5200; // ms za celo pot
const PAUSE = 0.16; // delež poti, ko na sredini miruje, da se vidi model

const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);
const film = (p: number) => {
  const half = (1 - PAUSE) / 2;
  if (p < half) return ease(p / half) / 2;
  return p < half + PAUSE ? 0.5 : 0.5 + ease((p - half - PAUSE) / half) / 2;
};

export function ShoeStory() {
  const { t } = useI18n();
  const stage = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const shoe = useRef<Shoe | null>(null);
  const seen = useRef(false);
  const frame = useRef(0);
  const near = useNear(stage);
  const [step, setStep] = useState(0);
  const [state, setState] = useState<"wait" | "on" | "off">("wait");

  function place(p: number) {
    range.current!.value = String(p * 100);
    shoe.current?.set(p);
    setStep(Math.round(p * 2));
  }

  function drive(time: number, path: (at: number) => number) {
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    frame.current = requestAnimationFrame(function next(now) {
      const at = Math.min(1, Math.max(0, (now - start) / time));
      place(path(at));
      if (at < 1) frame.current = requestAnimationFrame(next);
    });
  }

  const play = useRef(() => {});
  play.current = () => drive(PLAY, film);

  function go(goal: number) {
    const from = Number(range.current!.value) / 100;
    if (reducedMotion()) place(goal);
    else drive(500 + Math.abs(goal - from) * 1800, (at) => from + (goal - from) * ease(at));
  }

  useEffect(() => {
    if (!near) return;
    let gone = false;
    const canvas = document.createElement("canvas");
    const box = stage.current!;
    box.append(canvas);
    import("@/lib/shoe3d").then(({ showShoe }) => showShoe(canvas)).then((made) => {
      if (gone) return made.destroy();
      shoe.current = made;
      place(reducedMotion() ? 1 : 0);
      setState("on");
      if (seen.current) play.current();
    }).catch(() => { if (!gone) setState("off"); });
    return () => {
      gone = true;
      cancelAnimationFrame(frame.current);
      shoe.current?.destroy();
      shoe.current = null;
      canvas.remove();
    };
  }, [near]);

  useSeen(stage, () => {
    seen.current = true;
    if (shoe.current && range.current!.value === "0") play.current();
  }, 0.6);

  const pull = useRef({ x: 0, at: 0, speed: 0, on: false });
  const text = t.shoe;
  if (state === "off") return null;

  return (
    <section className="layers-part mt-16" aria-labelledby="shoe-title">
      <h2 id="shoe-title" className="heading text-h2">{text.title}</h2>
      <p className="mt-3 max-w-2xl text-lg text-muted">{text.desc}</p>
      <div ref={stage} className="shoe-stage" data-on={state === "on" || undefined} role="img" aria-label={text.label} tabIndex={0}
        onPointerDown={(e) => {
          if (e.button) return;
          pull.current = { x: e.clientX, at: e.timeStamp, speed: 0, on: true };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const from = pull.current;
          if (!from.on) return;
          const by = ((e.clientX - from.x) / e.currentTarget.clientWidth) * 6;
          const time = Math.max(4, e.timeStamp - from.at) / 1000;
          pull.current = { x: e.clientX, at: e.timeStamp, speed: from.speed + (by / time - from.speed) * 0.4, on: true };
          shoe.current?.turn(by);
        }}
        onPointerUp={(e) => {
          if (pull.current.on && !reducedMotion() && e.timeStamp - pull.current.at < 90) shoe.current?.spin(pull.current.speed);
          pull.current.on = false;
        }}
        onPointerCancel={() => { pull.current.on = false; }}
        onKeyDown={(e) => {
          const by = { ArrowLeft: -0.3, ArrowRight: 0.3 }[e.key];
          if (!by) return;
          e.preventDefault();
          shoe.current?.turn(by);
        }} />
      <div className="shoe-steps">
        <input ref={range} type="range" min={0} max={100} step="any" defaultValue={0} aria-label={text.slider} aria-valuetext={text.steps[STEPS[step]]}
          onChange={(e) => {
            cancelAnimationFrame(frame.current);
            place(Number(e.target.value) / 100);
          }} />
        <div className="shoe-names">
          {STEPS.map((name, i) => <button key={name} type="button" aria-pressed={step === i} onClick={() => go(i / 2)}>{text.steps[name]}</button>)}
        </div>
        <p className="shoe-text" aria-live="polite">{text.about[STEPS[step]]}</p>
      </div>
    </section>
  );
}
