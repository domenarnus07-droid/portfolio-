"use client";

// Koda na vrhu strani, ki res deluje: podčrtane vrednosti so gumbi in
// spremenijo projekt na zaslonu, temo in poudarjeno barvo strani.
import { useEffect, useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { withTransition } from "@/lib/viewTransition";
import { Panel } from "./Code";
import { useThemeSwitch } from "./ThemeToggle";

const ACCENTS = ["blue", "green", "violet", "orange"] as const;
type Accent = (typeof ACCENTS)[number];

export function HeroCode({ project, onProject }: { project: string; onProject: () => void }) {
  const { t } = useI18n();
  const c = t.hero.code;
  const { resolvedTheme } = useTheme();
  const switchTheme = useThemeSwitch();
  const [mounted, setMounted] = useState(false);
  const [accent, setAccent] = useState<Accent>("blue");

  // Shranjeno barvo nastavi že skripta v layout.tsx; tu jo samo preberemo.
  useEffect(() => {
    setMounted(true);
    const saved = ACCENTS.find((a) => a === document.documentElement.dataset.accent);
    if (saved) setAccent(saved);
  }, []);

  function nextAccent() {
    const next = ACCENTS[(ACCENTS.indexOf(accent) + 1) % ACCENTS.length];
    setAccent(next);
    withTransition(() => {
      document.documentElement.dataset.accent = next;
    });
    try {
      localStorage.setItem("dc-accent", next);
    } catch {}
  }

  const theme = mounted && resolvedTheme === "light" ? c.light : c.dark;
  const edit = (name: string, value: string, onClick: () => void, extra?: ReactNode) => (
    <button type="button" onClick={onClick} aria-label={`${name}: ${value}`} className="code-edit">
      &quot;{value}&quot;{extra}
    </button>
  );

  const rows: [string, ReactNode][] = [
    [c.author, <span key="a" className="tok-str">&quot;{siteConfig.name}&quot;</span>],
    [c.project, edit(c.project, project, onProject)],
    [c.theme, edit(c.theme, theme, switchTheme)],
    [c.color, edit(c.color, c.colors[accent], nextAccent, <span className="code-swatch" />)],
  ];

  return (
    <Panel file={`${c.name}.ts`} className="mt-6 max-w-lg">
      <p className="tok-cmt leading-6">{`// ${c.hint}`}</p>
      <p><span className="tok-key">const</span> <span className="tok-var">{c.name}</span> = {"{"}</p>
      {rows.map(([key, value]) => (
        <div key={key} className="code-in">{key}: {value},</div>
      ))}
      <p>{"};"}</p>
    </Panel>
  );
}
