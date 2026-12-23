// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// "Dirka nalaganja": dve okni se rišeta tako hitro, kot bi prišli podatki po izbrani
// povezavi. Vse razen številk teče v CSS (--t je čas nalaganja, --at delež za posamezen kos).
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { AVERAGE, MINE, SOURCE, SPEEDS, seconds, type Speed } from "@/lib/race";
import { siteConfig } from "@/lib/siteConfig";
import { useSeen } from "@/lib/useSeen";
import { reducedMotion } from "@/lib/viewTransition";
import { Section } from "./Section";
import { Check } from "./icons";

const at = (part: number, style: CSSProperties = {}) => ({ ...style, "--at": part } as CSSProperties);

// Poenostavljeni strani. Kosi pridejo po vrsti, kot jih naloži brskalnik.
const mine = (
  <div className="race-page is-mine">
    <span style={at(0.12)} className="race-side" />
    <span style={at(0.25, { left: "24%", top: "24%", width: "30%", height: "9%" })} className="is-strong" />
    <span style={at(0.35, { left: "24%", top: "39%", width: "26%", height: "4%" })} />
    <span style={at(0.4, { left: "24%", top: "47%", width: "22%", height: "4%" })} />
    <span style={at(0.5, { left: "24%", top: "60%", width: "14%", height: "10%" })} className="is-accent" />
    <span style={at(0.8, { left: "58%", top: "20%", width: "36%", height: "46%" })} className="is-image" />
    <span style={at(1, { left: "86%", top: "40%", width: "10%", height: "36%" })} className="is-image" />
    <span style={at(0.9, { left: "24%", top: "82%", width: "72%", height: "18%" })} />
  </div>
);
const average = (
  <div className="race-page">
    <span style={at(0.08, { left: 0, top: 0, width: "100%", height: "12%" })} />
    <span style={at(0.45, { left: 0, top: "12%", width: "100%", height: "44%" })} className="is-image" />
    <span style={at(0.2, { left: "6%", top: "24%", width: "42%", height: "8%" })} className="is-strong" />
    <span style={at(0.28, { left: "6%", top: "37%", width: "16%", height: "9%" })} className="is-accent" />
    <span style={at(0.6, { left: "6%", top: "62%", width: "27%", height: "38%" })} className="is-image" />
    <span style={at(0.72, { left: "36.5%", top: "62%", width: "27%", height: "38%" })} className="is-image" />
    <span style={at(0.86, { left: "67%", top: "62%", width: "27%", height: "38%" })} className="is-image" />
    <span style={at(1, { left: "14%", top: "70%", width: "72%", height: "20%" })} className="race-banner"><i /><i /></span>
  </div>
);

function Lane({ name, weight, time, first, run, children }: { name: string; weight: string; time: number; first?: boolean; run: number; children: ReactNode }) {
  const { lang } = useI18n();
  const clock = useRef<HTMLElement>(null);
  const [done, setDone] = useState(false);
  const show = (s: number) => {
    const text = s.toFixed(s < 1 ? 2 : 1);
    return `${lang === "en" ? text : text.replace(".", ",")} s`;
  };
  const shown = useRef(show);
  shown.current = show;

  useEffect(() => {
    setDone(!run);
    if (!run) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const s = Math.min(time, Math.max(0, now - start) / 1000);
      if (clock.current) clock.current.textContent = shown.current(s);
      if (s < time) frame = requestAnimationFrame(tick);
      else setDone(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [run, time]);

  return (
    <div className={`race-lane ${done ? "is-done" : ""} ${first ? "is-first" : ""}`} style={{ "--t": `${time}s` } as CSSProperties}>
      <div className="race-window" key={run}>
        <p className="builder-bar"><i /><i /><i /><span>{name}</span></p>
        {children}
        <span className="race-progress" />
      </div>
      <p className="race-result">
        <b ref={clock} key={`${lang} ${done}`}>{show(done ? time : 0)}</b>
        {first && done && <Check />}
        <span>{weight}</span>
      </p>
    </div>
  );
}

export function Race() {
  const { t, lang } = useI18n();
  const r = t.race;
  const box = useRef<HTMLDivElement>(null);
  const [speed, setSpeed] = useState<Speed>("weak");
  const [run, setRun] = useState(0); // 0 je mirujoče stanje s končnim časom
  const [phone, setPhone] = useState(false);
  useEffect(() => setPhone(matchMedia("(max-width: 767px)").matches), []);
  const start = () => { if (!reducedMotion()) setRun((n) => n + 1); };
  useSeen(box, start, 0.6);

  const heavy = phone ? AVERAGE.phone : AVERAGE.desktop;
  const size = (kB: number) => {
    const text = kB < 1000 ? `${kB} kB` : `${(kB / 1000).toFixed(1)} MB`;
    return lang === "en" ? text : text.replace(".", ",");
  };

  return (
    <Section id="race" title={r.title} desc={r.desc}>
      <div ref={box} className="race">
        <div className="race-controls">
          <div role="group" aria-label={r.speed} className="segment">
            {(Object.keys(SPEEDS) as Speed[]).map((s) => (
              <button key={s} type="button" aria-pressed={speed === s} onClick={() => { setSpeed(s); start(); }}>
                {r.speeds[s]} <span className="race-speed">{SPEEDS[s]} Mb/s</span>
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary" onClick={start}>{r.again}</button>
        </div>
        <div className="race-lanes">
          <Lane name={new URL(siteConfig.url).host} weight={size(MINE)} time={seconds(MINE, speed)} run={run} first>{mine}</Lane>
          <Lane name={r.average} weight={size(heavy)} time={seconds(heavy, speed)} run={run}>{average}</Lane>
        </div>
        <p className="race-note">{r.note} <a className="link" href={SOURCE} target="_blank" rel="noopener noreferrer">HTTP Archive</a></p>
      </div>
    </Section>
  );
}
