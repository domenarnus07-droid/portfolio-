// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Mali terminal: obiskovalec vpiše ukaz (ali ga izbere) in dobi odgovor.
// Ukazi so v slovarju (t.terminal.cmds); razume tudi ukaze ostalih jezikov.
// Prvi ukaz se enkrat natipka sam, razen če je obiskovalec hitrejši.
// Za novo leto (31. 12. in 1. 1.) je to "git tag 2027" z voščilom, za tistega, ki se
// vrne, pa "git pull" z novostmi od zadnjega obiska (lib/visit.ts).
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { projects, skillGroups } from "@/data/projects";
import { siteConfig } from "@/lib/siteConfig";
import type { Commit } from "@/lib/github";
import { useI18n } from "@/lib/i18n";
import { plain } from "@/lib/text";
import { useGo } from "@/lib/useGo";
import { switchTheme } from "@/lib/theme";
import { newYear } from "@/lib/season";
import { newSince } from "@/lib/visit";
import { Check, Copy } from "./icons";
import { useSeen } from "@/lib/useSeen";
import { reducedMotion } from "@/lib/viewTransition";

// Igrica se naloži šele z ukazom.
const Snake = dynamic(() => import("./Snake"), { ssr: false });

type Cmd = "help" | "projects" | "skills" | "services" | "about" | "contact" | "open" | "theme" | "snake" | "clear" | "tag" | "pull";
type Entry = { id: number; input: string; output: ReactNode };

const ALIASES: Record<string, Cmd> = {
  pomoc: "help", hilfe: "help", help: "help", "?": "help",
  projekti: "projects", projekte: "projects", projects: "projects", ls: "projects",
  znanja: "skills", vescine: "skills", kenntnisse: "skills", skills: "skills",
  ponudba: "services", ponuda: "services", angebot: "services", services: "services",
  omeni: "about", "o meni": "about", about: "about", ueber: "about", uber: "about", whoami: "about",
  kontakt: "contact", contact: "contact",
  odpri: "open", otvori: "open", oeffne: "open", offne: "open", open: "open", cd: "open",
  tema: "theme", theme: "theme", design: "theme",
  pocisti: "clear", ocisti: "clear", leeren: "clear", clear: "clear", cls: "clear",
  kaca: "snake", snake: "snake", zmija: "snake", schlange: "snake",
  "git tag": "tag", git: "tag", "git pull": "pull", pull: "pull",
};

export function Terminal({ changes }: { changes: Commit[] }) {
  const { t, lang } = useI18n();
  const go = useGo();
  const [log, setLog] = useState<Entry[]>([]);
  const [value, setValue] = useState("");
  const [past, setPast] = useState<string[]>([]);
  const cursor = useRef(0);
  const nextId = useRef(0);
  const screen = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [typing, setTyping] = useState(false);
  const touched = useRef(false);
  const fresh = useRef<Commit[] | null>(null);
  useEffect(() => { fresh.current = newSince(changes); }, [changes]);
  const take = () => {
    if (typing) setValue("");
    touched.current = true;
    setTyping(false);
  };

  useEffect(() => {
    screen.current?.scrollTo({ top: playing ? 0 : screen.current.scrollHeight });
  }, [log, playing]);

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
        setTimeout(() => go(`/projekti/${p.id}`), 450);
        return `${t.terminal.opening} ${p.title} …`;
      }
      case "theme":
        switchTheme();
        return t.terminal.themeDone;
      case "pull": {
        const list = fresh.current ?? changes; // ob prvem obisku zadnje spremembe
        const { since, latest, upToDate } = t.terminal;
        if (!list.length) return <><p><span className="tok-str">{upToDate}</span></p><div className="pt-2">{help}</div></>;
        return (
          <>
            <p className="tok-str">{fresh.current ? since : latest}</p>
            <ul className="term-news">
              {list.map((c) => (
                <li key={c.sha}><a className="term-link" href={c.url} target="_blank" rel="noopener noreferrer">{c.sha.slice(0, 7)}</a><span>{c.title}</span></li>
              ))}
            </ul>
          </>
        );
      }
      case "tag": {
        const year = newYear();
        if (!year) return t.terminal.unknown;
        return <><p className="term-year">{t.terminal.newYear} {year}!</p>{help}</>;
      }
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
    if (cmd === "snake") return setPlaying(true);
    const output = answer(cmd, rest.join(" "));
    setLog((l) => [...l.slice(-19), { id: nextId.current++, input: input.trim(), output }]);
  }

  function endGame(score: number, record: boolean) {
    setPlaying(false);
    const { cmds, over, retry, record: best } = t.terminal;
    const output = <p>{over} {score}. {record && <><b className="tok-str font-normal">{best}</b>{" "}</>}<button type="button" className="term-link" onClick={() => setPlaying(true)}>{retry}</button></p>;
    setLog((l) => [...l.slice(-19), { id: nextId.current++, input: cmds.snake, output }]);
  }

  const firstWord = () => (newYear() ? `git tag ${newYear()}` : fresh.current && t.terminal.cmds.pull);

  const latestRun = useRef(run);
  const latestWord = useRef(firstWord);
  latestWord.current = firstWord;
  latestRun.current = run;
  useSeen(box, () => {
    if (touched.current) return;
    const word = firstWord() ?? t.terminal.cmds.projects;
    let n = 0;
    setTyping(true);
    const timer = setInterval(() => {
      if (touched.current) return clearInterval(timer);
      n += 1;
      if (n <= word.length) return setValue(word.slice(0, n));
      if (n < word.length + 4) return; // kratek premor pred "Enter"
      clearInterval(timer);
      setTyping(false);
      latestRun.current(word);
    }, 95);
    return () => clearInterval(timer);
  }, 0.6);

  // Ob omejenem gibanju se nič ne tipka, voščilo in novosti pa so vseeno tam.
  useEffect(() => {
    const word = latestWord.current();
    if (reducedMotion() && word) latestRun.current(word);
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    setPlaying(false);
    run(value);
  }

  // Puščici gor/dol listata po prejšnjih ukazih.
  function browse(e: KeyboardEvent) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    cursor.current = Math.min(past.length, Math.max(0, cursor.current + (e.key === "ArrowUp" ? -1 : 1)));
    setValue(past[cursor.current] ?? "");
  }

  // Isti naslov v pravem terminalu izpiše vizitko (app/vizitka).
  // V Windows PowerShell je "curl" ime drugega ukaza, pravi je curl.exe.
  const curl = useSyncExternalStore(() => () => {}, () => (/Windows/.test(navigator.userAgent) ? "curl.exe" : "curl"), () => "curl");
  const command = `${curl} -L ${new URL(siteConfig.url).host}${lang === "sl" ? "" : `/${lang}`}`;
  const copy = () => navigator.clipboard.writeText(command).then(() => setCopied(true), () => {});
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const quick = [t.terminal.cmds.projects, t.terminal.cmds.skills, t.terminal.cmds.contact, t.terminal.cmds.snake, t.terminal.cmds.help];

  return (
    <div ref={box} className="lg:self-start" onPointerDown={take} onFocus={take}>
      <div className="term">
        <h3 className="panel-bar">{t.terminal.title}</h3>
        <div ref={screen} className="term-screen" role="log" aria-live="polite" tabIndex={0} aria-label={t.terminal.title}>
          {playing ? <Snake onEnd={endGame} /> : <>
          <p>{t.terminal.welcome}</p>
          {log.length === 0 && <div className="mt-3">{help}</div>}
          {log.map((e) => (
            <div key={e.id} className="mt-3">
              <p className="term-input"><span className="tok-key">$</span> {e.input}</p>
              <div className="mt-1 space-y-1">{e.output}</div>
            </div>
          ))}
          </>}
        </div>
        <form onSubmit={submit} className="term-form">
          <span className="tok-key" aria-hidden="true">$</span>
          <span className="term-field">
          <input value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={browse} aria-label={t.terminal.label}
            autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="go" />
          {typing && <span className="term-caret" aria-hidden="true" style={{ translate: `${value.length}ch -50%` }} />}
          </span>
          <button type="submit">{t.terminal.run}</button>
        </form>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {quick.map((q) => <button key={q} type="button" className="chip" onClick={() => { setPlaying(false); run(q); }}>{q}</button>)}
      </div>
      <p className="mt-4 hidden text-sm text-muted sm:block">
        {t.terminal.real} <button type="button" className="term-copy" onClick={copy}>{command} {copied ? <Check /> : <Copy />}</button>
        <span role="status" className="sr-only">{copied && t.terminal.copied}</span>
      </p>
    </div>
  );
}
