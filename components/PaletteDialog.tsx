"use client";

// Okno iskalnika: vpišeš, s puščicama izbereš in potrdiš z Enter.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { projects } from "@/data/projects";
import { ACCENTS, setAccent } from "@/lib/accent";
import { LANGS, useI18n } from "@/lib/i18n";
import { navLinks, siteConfig } from "@/lib/siteConfig";
import { chat } from "@/lib/signals";
import { plain } from "@/lib/text";
import { useGo } from "@/lib/useGo";
import { useThemeSwitch } from "./ThemeToggle";

type Item = { id: string; group: string; label: string; note?: string; find?: string; run: () => void; stay?: boolean };

export function PaletteDialog({ onClose }: { onClose: () => void }) {
  const { t, setLang } = useI18n();
  const go = useGo();
  const switchTheme = useThemeSwitch();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const p = t.palette;

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);

  const items: Item[] = [
    ...navLinks.map((l) => ({
      id: l.id, group: p.groups.go, label: t.nav[l.key], run: () => go(l.id === "home" ? "/" : `/#${l.id}`),
    })),
    ...projects.map((x) => ({ id: x.id, group: p.groups.projects, label: x.title, run: () => go(`/projekti/${x.id}`) })),
    { id: "theme", group: p.groups.settings, label: p.theme, run: switchTheme },
    ...ACCENTS.map((a) => ({ id: a, group: p.groups.settings, label: `${p.color}: ${t.hero.code.colors[a]}`, run: () => setAccent(a) })),
    ...LANGS.map((l) => ({ id: l.code, group: p.groups.settings, label: `${p.language}: ${l.name}`, run: () => setLang(l.code) })),
    {
      id: "copy", group: p.groups.links, label: copied ? p.copied : p.copy, find: p.copy, note: siteConfig.email, stay: true,
      run: () => navigator.clipboard?.writeText(siteConfig.email).then(() => setCopied(true), () => {}),
    },
    { id: "chat", group: p.groups.links, label: t.chatbot.open, run: chat.send },
    { id: "github", group: p.groups.links, label: p.github, note: "github.com", run: () => void open(siteConfig.social.github, "_blank", "noopener") },
  ];

  // Vsaka vpisana beseda se mora pojaviti v imenu ali skupini.
  const words = useMemo(() => plain(query).split(/\s+/).filter(Boolean), [query]);
  const found = items.filter((i) => words.every((w) => plain(`${i.group} ${i.find ?? i.label}`).includes(w)));
  const current = found[Math.min(index, found.length - 1)];

  useEffect(() => {
    if (current) document.getElementById(`cmd-${current.id}`)?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function pick(item: Item | undefined) {
    if (!item) return;
    if (!item.stay) onClose();
    // Najprej se okno zapre in vrne fokus, šele nato se stran premakne.
    setTimeout(item.run);
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === "Enter") pick(current);
    else if (e.key === "ArrowDown") setIndex((i) => (i + 1) % Math.max(1, found.length));
    else if (e.key === "ArrowUp") setIndex((i) => (i - 1 + found.length) % Math.max(1, found.length));
    else return;
    e.preventDefault();
  }

  return (
    <dialog ref={dialog} className="cmd" aria-label={p.title} onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <input autoFocus value={query} onChange={(e) => { setQuery(e.target.value); setIndex(0); }} onKeyDown={onKey}
        placeholder={p.placeholder} aria-label={p.placeholder} role="combobox" aria-expanded="true" aria-controls="cmd-list"
        aria-activedescendant={current && `cmd-${current.id}`} autoComplete="off" spellCheck={false} />
      <div id="cmd-list" role="listbox" aria-label={p.title} className="cmd-list">
        {found.length === 0 && <p className="px-3 py-4 text-sm text-muted">{p.empty}</p>}
        {found.map((item, i) => (
          <div key={item.id} role="presentation">
            {item.group !== found[i - 1]?.group && <p className="cmd-group" role="presentation">{item.group}</p>}
            <div id={`cmd-${item.id}`} role="option" aria-selected={item === current} className="cmd-item"
              onPointerMove={() => i !== index && setIndex(i)} onClick={() => pick(item)}>
              <span>{item.label}</span>
              {item.note && <span>{item.note}</span>}
            </div>
          </div>
        ))}
      </div>
    </dialog>
  );
}
