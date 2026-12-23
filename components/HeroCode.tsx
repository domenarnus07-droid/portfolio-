// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Koda na vrhu strani, ki res deluje: klik na projekt ga pokaže na zaslonu,
// tema in barva pa spremenita celo stran.
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { projects } from "@/data/projects";
import { build } from "@/lib/build";
import { ACCENTS, setAccent, useAccent } from "@/lib/accent";
import { useI18n } from "@/lib/i18n";
import { useThemeSwitch } from "./ThemeToggle";
import { UpDown } from "./icons";

export function HeroCode({ active, running, onPick }: { active: number; running: boolean; onPick: (i: number) => void }) {
  const { t } = useI18n();
  const c = t.hero.code;
  const { resolvedTheme } = useTheme();
  const switchTheme = useThemeSwitch();
  const accent = useAccent();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const key = (name: string) => <><span className="tok-key">const</span> <span className="tok-var">{name}</span> = </>;
  const values = [
    { name: c.theme, value: mounted && resolvedTheme === "light" ? c.light : c.dark, change: switchTheme },
    { name: c.color, value: c.colors[accent], change: () => setAccent(ACCENTS[(ACCENTS.indexOf(accent) + 1) % ACCENTS.length]) },
  ];

  return (
    <div {...build(7, "HeroCode")} className="mt-9 max-w-lg"><div className="panel">
      <p className="panel-bar"><span>{c.name}.ts</span><span className="font-sans">{c.hint}</span></p>
      <div className="code code-lines">
        <div><span>{key(c.projects)}[</span></div>
        <div role="group" aria-label={t.hero.pick} className="contents">
          {projects.map((p, i) => (
            <button key={p.id} type="button" onClick={() => onPick(i)} aria-pressed={i === active} className="code-pick">
              <span className="pl-[2ch]"><span className="tok-str">&quot;{p.title}&quot;</span>,</span>
              {i === active && <span key={`${active}-${running}`} className={`code-run ${running ? "is-running" : ""}`} />}
            </button>
          ))}
        </div>
        <div><span>];</span></div>
        {values.map((v) => (
          <div key={v.name}>
            <span>
              {key(v.name)}
              <button type="button" onClick={v.change} aria-label={`${v.name}: ${v.value}`} className="code-edit">
                &quot;{v.value}&quot; <UpDown />
              </button>;
            </span>
          </div>
        ))}
      </div>
    </div></div>
  );
}
