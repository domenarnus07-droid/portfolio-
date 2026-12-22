"use client";

// Mali terminal: obiskovalec vpiše ukaz (ali ga izbere) in dobi odgovor.
// Ukazi so v slovarju (t.terminal.cmds); razume tudi ukaze ostalih jezikov.
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { projects, skillGroups } from "@/data/projects";
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { waitForRoute, withTransition } from "@/lib/viewTransition";
import { useThemeSwitch } from "./ThemeToggle";

type Cmd = "help" | "projects" | "skills" | "services" | "about" | "contact" | "open" | "theme" | "clear";
type Entry = { id: number; input: string; output: ReactNode };

const ALIASES: Record<string, Cmd> = {
  pomoc: "help", help: "help", "?": "help",
  projekti: "projects", projects: "projects", ls: "projects",
  znanja: "skills", vescine: "skills", skills: "skills",
  ponudba: "services", ponuda: "services", services: "services",
  omeni: "about", "o meni": "about", about: "about", whoami: "about",
  kontakt: "contact", contact: "contact",
  odpri: "open", otvori: "open", open: "open", cd: "open",
  tema: "theme", theme: "theme",
  pocisti: "clear", ocisti: "clear", clear: "clear", cls: "clear",
};

// "Veščine" → "vescine", da šumniki in velike črke niso pomembni.
const plain = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function Terminal() {
  const { t } = useI18n();
  const router = useRouter();
  const switchTheme = useThemeSwitch();
  const [log, setLog] = useState<Entry[]>([]);
  const [value, setValue] = useState("");
  const [past, setPast] = useState<string[]>([]);
  const cursor = useRef(0);
  const nextId = useRef(0);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [log]);

  const help = (
    <dl className="term-grid">
      {(Object.keys(t.terminal.helpText) as (keyof typeof t.terminal.helpText)[]).map((k) => (
        <div key={k} className="contents"><dt className="tok-var">{t.terminal.cmds[k]}</dt><dd>{t.terminal.helpText[k]}</dd></div>
      ))}
    </dl>
  );

  function answer(cmd: Cmd | undefined, arg: string): ReactNode {
    const { cmds } = t.terminal;
    switch (cmd) {
      case "help":
        return help;
      case "projects":
        return (
          <ul className="space-y-1.5">
            {projects.map((p) => (
              <li key={p.id}>
                <button type="button" className="term-link" onClick={() => run(`${cmds.open} ${p.title.toLowerCase()}`)}>{p.title}</button>
                <span className="block">{t.items[p.id].short}</span>
              </li>
            ))}
          </ul>
        );
      case "skills":
        return (Object.keys(skillGroups) as (keyof typeof skillGroups)[]).map((g) => <p key={g}>{skillGroups[g].join(", ")}</p>);
      case "services":
        return t.services.items.map((s) => <p key={s.id}><span className="tok-str">{s.title}.</span> {s.text}</p>);
      case "about":
        return t.about.p.map((p) => <p key={p}>{p}</p>);
      case "contact":
        return (
          <>
            <p><a className="term-link" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></p>
            <p><a className="term-link" href={siteConfig.phoneHref}>{siteConfig.phone}</a></p>
          </>
        );
      case "open": {
        const name = plain(arg).replace(/[\s-]/g, "");
        const p = name && projects.find((x) => plain(x.title).replace(/[\s-]/g, "").includes(name));
        if (!p) return t.terminal.which;
        setTimeout(() => withTransition(() => {
          const ready = waitForRoute();
          router.push(`/projekti/${p.id}`);
          return ready;
        }), 450);
        return `${t.terminal.opening} ${p.title} …`;
      }
      case "theme":
        switchTheme();
        return t.terminal.themeDone;
      default:
        return t.terminal.unknown;
    }
  }

  function run(input: string) {
    const text = plain(input);
    if (!text) return;
    const [first, ...rest] = text.split(/\s+/);
    const cmd = ALIASES[text] ?? ALIASES[first];
    const history = [...past, input.trim()];
    setPast(history);
    cursor.current = history.length;
    setValue("");
    if (cmd === "clear") return setLog([]);
    const output = answer(cmd, rest.join(" "));
    setLog((l) => [...l.slice(-19), { id: nextId.current++, input: input.trim(), output }]);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    run(value);
  }

  // Puščici gor/dol listata po prejšnjih ukazih.
  function browse(e: KeyboardEvent) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    cursor.current = Math.min(past.length, Math.max(0, cursor.current + (e.key === "ArrowUp" ? -1 : 1)));
    setValue(past[cursor.current] ?? "");
  }

  const quick = [t.terminal.cmds.projects, t.terminal.cmds.skills, t.terminal.cmds.contact, t.terminal.cmds.help];

  return (
    <div className="lg:sticky lg:top-24 lg:self-start">
      <h3 className="mb-4 text-xl font-semibold">{t.terminal.title}</h3>
      <div className="term">
        <div ref={screen} className="term-screen" role="log" aria-live="polite" tabIndex={0} aria-label={t.terminal.title}>
          <p>{t.terminal.welcome}</p>
          {log.length === 0 && <div className="mt-3">{help}</div>}
          {log.map((e) => (
            <div key={e.id} className="mt-3">
              <p className="term-input"><span className="tok-key">&gt;</span> {e.input}</p>
              <div className="mt-1 space-y-1">{e.output}</div>
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="term-form">
          <span className="tok-key" aria-hidden="true">&gt;</span>
          <input value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={browse} aria-label={t.terminal.label}
            autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="go" />
          <button type="submit">{t.terminal.run}</button>
        </form>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {quick.map((q) => <button key={q} type="button" className="chip" onClick={() => run(q)}>{q}</button>)}
      </div>
    </div>
  );
}
