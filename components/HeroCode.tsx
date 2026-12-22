"use client";

// Koda na vrhu strani, ki res deluje: vrednosti so gumbi in spremenijo
// projekt na zaslonu, temo in poudarjeno barvo strani.
import { useEffect, useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { ACCENTS, setAccent, useAccent } from "@/lib/accent";
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { useThemeSwitch } from "./ThemeToggle";
import { UpDown } from "./icons";

export function HeroCode({ project, onProject }: { project: string; onProject: () => void }) {
  const { t } = useI18n();
  const c = t.hero.code;
  const { resolvedTheme } = useTheme();
  const switchTheme = useThemeSwitch();
  const accent = useAccent();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const theme = mounted && resolvedTheme === "light" ? c.light : c.dark;
  const edit = (name: string, value: string, onClick: () => void, extra?: ReactNode) => (
    <button type="button" onClick={onClick} aria-label={`${name}: ${value}`} className="code-edit">
      &quot;{value}&quot; {extra}<UpDown />
    </button>
  );

  const rows: [string, ReactNode][] = [
    [c.author, <span key="author" className="tok-str">&quot;{siteConfig.name}&quot;</span>],
    [c.project, edit(c.project, project, onProject)],
    [c.theme, edit(c.theme, theme, switchTheme)],
    [c.color, edit(c.color, c.colors[accent], () => setAccent(ACCENTS[(ACCENTS.indexOf(accent) + 1) % ACCENTS.length]), <span className="code-swatch" />)],
  ];

  return (
    <div className="panel mt-8 max-w-md">
      <p className="panel-bar"><span>{c.name}.ts</span><span className="font-sans">{c.hint}</span></p>
      <div className="code code-lines">
        <div><span><span className="tok-key">const</span> <span className="tok-var">{c.name}</span> = {"{"}</span></div>
        {rows.map(([key, value]) => <div key={key}><span className="pl-[2ch]">{key}: {value},</span></div>)}
        <div>{"};"}</div>
      </div>
    </div>
  );
}
