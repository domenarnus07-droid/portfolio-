// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// "Sestavi si stran": izbire na levi, predogled na računalniku in telefonu na desni.
// Gumb odnese zamisel v kontaktni obrazec, povezava pa jo odpre pri nekom drugem.
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { ideaHash, readIdea } from "@/lib/idea";
import { COLORS, FONTS, KINDS, NAME_MAX, START, TONES, address, type Design } from "@/lib/mock";
import { useNear } from "@/lib/near";
import { askFor } from "@/lib/prefill";
import { Section } from "./Section";
import { MockWindow } from "./MockWindow";
import { PixelName } from "./PixelName";
import { Check, Link, Moon, Sun } from "./icons";

// Predogled z risbami se naloži šele, ko se razdelek približa zaslonu.
const SiteMock = dynamic(() => import("./SiteMock").then((m) => m.SiteMock), { ssr: false });

const ICONS: Record<Design["kind"], ReactNode> = {
  obrt: <><path d="m3.5 11.5 8.5-7.5 8.5 7.5" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5.5h4V20" /></>,
  trgovina: <><path d="M5.5 8h13l1 12h-15z" /><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" /></>,
  gostilna: <><path d="M4.5 10h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" /><path d="M16.5 11.5h1.7a2.3 2.3 0 0 1 0 4.6h-1.9" /><path d="M8.5 7c-1-1.2 1-1.8 0-3M12.5 7c-1-1.2 1-1.8 0-3" /></>,
  salon: <><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="6.5" cy="17.5" r="2.5" /><path d="M8.6 8 20 17.5M8.6 16 20 6.5" /></>,
};
const kindIcon = (k: Design["kind"]) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[k]}</svg>
);

export function SiteBuilder() {
  const { t, lang } = useI18n();
  const b = t.builder;
  const [design, setDesign] = useState(START);
  const [made, setMade] = useState(""); // ime s povezave, po kateri je obiskovalec prišel
  const [shared, setShared] = useState<"" | "shared" | "inBar">("");
  const [picked, setPicked] = useState(false); // predogled se giblje šele, ko obiskovalec zamenja dejavnost
  const set = (change: Partial<Design>) => {
    if (change.kind) setPicked(true);
    setDesign((d) => ({ ...d, ...change }));
  };
  const name = design.name.trim() || b.sample;
  const dark = design.tone === "dark";
  const accent = COLORS[design.color][dark ? 1 : 0];
  const view = useRef<HTMLDivElement>(null);
  const mock = useNear(view) && <SiteMock design={design} text={b.kinds[design.kind]} name={name} />;

  useEffect(() => {
    const open = () => {
      const idea = readIdea(location.hash);
      if (!idea) return;
      setDesign(idea);
      setMade(idea.name);
      document.getElementById("builder")?.scrollIntoView({ behavior: "instant" });
    };
    open();
    // Ko se naložijo slike nad razdelkom, se ta lahko premakne.
    if (document.readyState !== "complete") addEventListener("load", open, { once: true });
    addEventListener("hashchange", open);
    return () => {
      removeEventListener("load", open);
      removeEventListener("hashchange", open);
    };
  }, []);
  useEffect(() => {
    if (!shared) return;
    const timer = setTimeout(() => setShared(""), 3000);
    return () => clearTimeout(timer);
  }, [shared]);

  // Telefon odpre svoje okno za deljenje, računalnik povezavo kopira.
  async function share() {
    const url = location.origin + location.pathname + ideaHash(design);
    if (navigator.share && matchMedia("(pointer: coarse)").matches) return void navigator.share({ url }).catch(() => {});
    try {
      await navigator.clipboard.writeText(url);
      setShared("shared");
    } catch {
      history.replaceState(null, "", url);
      setShared("inBar");
    }
  }

  const choice = <K extends "kind" | "tone" | "font">(key: K, values: readonly Design[K][], label: (v: Design[K]) => ReactNode, className: string) => (
    <div role="group" aria-labelledby={`d-${key}`}>
      <span id={`d-${key}`} className="label">{b.ask[key]}</span>
      <div className={className}>
        {values.map((v) => (
          <button key={v} type="button" aria-pressed={design[key] === v} onClick={() => set({ [key]: v } as Partial<Design>)}>{label(v)}</button>
        ))}
      </div>
    </div>
  );

  const swatches = (id: string) => (
    <div role="group" aria-labelledby={id}>
      <span id={id} className="label">{b.ask.color}</span>
      <div className="swatches">
        {(Object.keys(COLORS) as Design["color"][]).map((c) => (
          <button key={c} type="button" aria-label={b.colors[c]} title={b.colors[c]} aria-pressed={design.color === c}
            style={{ "--swatch": COLORS[c][dark ? 1 : 0], "--swatch-on": dark ? "#11151b" : "#fff" } as CSSProperties} onClick={() => set({ color: c })}><Check /></button>
        ))}
      </div>
    </div>
  );

  const send = () => askFor({
    what: design.kind === "trgovina" ? "trgovina" : "stran",
    note: `${b.message}: ${[name, b.kinds[design.kind].label, b.colors[design.color], b.tones[design.tone], b.fonts[design.font]].map((x, i) => (i > (lang === "de" ? 1 : 0) ? x.toLowerCase() : x)).join(", ")}.`,
  });

  return (
    <Section id="builder" title={b.title} desc={made ? <><b className="font-semibold text-fg">{b.made} {made}.</b> {b.edit}</> : b.desc}>
      <div className="builder">
        <div className="builder-form">
          <div>
            <label htmlFor="d-name" className="label">{b.name}</label>
            <input id="d-name" type="text" autoComplete="organization" maxLength={NAME_MAX} className="field" placeholder={b.sample}
              value={design.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
          {choice("kind", KINDS, (v) => <>{kindIcon(v)} {b.kinds[v].label}</>, "builder-kinds")}
          {swatches("d-color")}
          {choice("tone", TONES, (v) => <>{v === "dark" ? <Moon /> : <Sun />} {b.tones[v]}</>, "segment")}
          {choice("font", FONTS, (v) => <><span className={`font-sample is-${v}`} aria-hidden="true">Aa</span> {b.fonts[v]}</>, "segment")}
          <div className="builder-send">
            <a href="#contact" className="btn btn-primary" onClick={send}>{b.send}</a>
            <button type="button" className="btn btn-ghost" onClick={share}>{shared ? <Check /> : <Link />} <span role="status">{b[shared || "share"]}</span></button>
          </div>
          <p className="text-sm text-muted lg:hidden">{b.note}</p>
        </div>

        <div ref={view} className={`builder-view ${picked ? "is-picked" : ""}`} style={{ "--accent": accent, "--strong": COLORS[design.color][0], "--glow": COLORS[design.color][1] } as CSSProperties}>
          <div className="builder-stage" role="group" aria-label={`${b.preview}: ${name}`}>
            <MockWindow address={address(name, b.end)} label={b.stretch}>{mock}</MockWindow>
            <div className="builder-phone">{mock}</div>
          </div>
          {/* Izbire, kot jih vidi programer. */}
          <div className="builder-code">
            <span><b>--accent</b> <i />{accent}</span>
            <span><b>--bg</b> {dark ? "#14171d" : "#ffffff"}</span>
            <span><b>font</b> {design.font === "classic" ? "Palatino" : "Mona Sans"}</span>
            <p className="builder-note">{b.note}</p>
          </div>
        </div>
      </div>
      <PixelName value={design.name} sample={b.sample} color={design.color} swatches={swatches("p-color")} onChange={(name) => set({ name })} />
    </Section>
  );
}
