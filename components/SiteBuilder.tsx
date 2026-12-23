// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// "Sestavi si stran": izbire na levi, predogled na računalniku in telefonu na desni.
// Gumb odnese zamisel v kontaktni obrazec.
import { useState, type CSSProperties } from "react";
import { useI18n } from "@/lib/i18n";
import { COLORS, FONTS, KINDS, START, TONES, address, type Design } from "@/lib/mock";
import { askFor } from "@/lib/prefill";
import { Section } from "./Section";
import { SiteMock } from "./SiteMock";

export function SiteBuilder() {
  const { t } = useI18n();
  const b = t.builder;
  const [design, setDesign] = useState(START);
  const set = (change: Partial<Design>) => setDesign((d) => ({ ...d, ...change }));
  const name = design.name.trim() || b.sample;
  const mock = <SiteMock design={design} text={b.kinds[design.kind]} sample={b.sample} />;

  const choice = <K extends "kind" | "tone" | "font">(key: K, values: readonly Design[K][], label: (v: Design[K]) => string, className: string) => (
    <div role="group" aria-labelledby={`d-${key}`}>
      <span id={`d-${key}`} className="label">{b.ask[key]}</span>
      <div className={className}>
        {values.map((v) => (
          <button key={v} type="button" aria-pressed={design[key] === v} onClick={() => set({ [key]: v } as Partial<Design>)}>{label(v)}</button>
        ))}
      </div>
    </div>
  );

  const send = () => askFor({
    what: design.kind === "trgovina" ? "trgovina" : "stran",
    note: `${b.message}: ${[name, b.kinds[design.kind].label, b.colors[design.color], b.tones[design.tone], b.fonts[design.font]].map((x, i) => (i ? x.toLowerCase() : x)).join(", ")}.`,
  });

  return (
    <Section id="builder" title={b.title} desc={b.desc}>
      <div className="builder">
        <div className="builder-form">
          <div>
            <label htmlFor="d-name" className="label">{b.name}</label>
            <input id="d-name" type="text" autoComplete="organization" maxLength={34} className="field" placeholder={b.sample}
              value={design.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
          {choice("kind", KINDS, (v) => b.kinds[v].label, "segment builder-kinds")}
          <div role="group" aria-labelledby="d-color">
            <span id="d-color" className="label">{b.ask.color}</span>
            <div className="swatches">
              {(Object.keys(COLORS) as Design["color"][]).map((c) => (
                <button key={c} type="button" aria-label={b.colors[c]} title={b.colors[c]} aria-pressed={design.color === c}
                  style={{ "--swatch": COLORS[c][design.tone === "dark" ? 1 : 0] } as CSSProperties} onClick={() => set({ color: c })} />
              ))}
            </div>
          </div>
          {choice("tone", TONES, (v) => b.tones[v], "segment")}
          {choice("font", FONTS, (v) => b.fonts[v], "segment")}
          <a href="#contact" className="btn btn-primary min-h-12 w-full" onClick={send}>{b.send}</a>
          <p className="text-sm text-muted lg:hidden">{b.note}</p>
        </div>

        <figure className="builder-view">
          <div className="tile-shots" role="img" aria-label={`${b.preview}: ${name}`}>
            <div className="builder-screen"><p className="builder-bar"><i /><i /><i /><span>{address(name)}</span></p>{mock}</div>
            <div className="builder-phone">{mock}</div>
          </div>
          <figcaption className="mt-4 hidden text-sm text-muted lg:block">{b.note}</figcaption>
        </figure>
      </div>
    </Section>
  );
}
