// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Zadnji commiti z GitHuba. Podatke pripravi strežnik (lib/github.ts).
// Ko pridejo v vidno polje, se izpišejo po vrsti, oznake pa se sestavijo iz naključnih znakov.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Commit } from "@/lib/github";
import { useI18n } from "@/lib/i18n";
import { useSeen } from "@/lib/useSeen";
import { Section } from "./Section";

const ROW = 110; // ms med vrsticami
const random = () => "0123456789abcdef"[Math.floor(Math.random() * 16)];

function Hash({ sha, wait }: { sha: string; wait: number | null }) {
  const [text, setText] = useState(sha);
  useEffect(() => {
    if (wait === null) return;
    let n = -wait / 45;
    const timer = setInterval(() => {
      n += 1;
      const done = Math.max(0, Math.floor(n / 2));
      setText(sha.slice(0, done) + Array.from(sha.slice(done), random).join(""));
      if (done >= sha.length) clearInterval(timer);
    }, 45);
    return () => {
      clearInterval(timer);
      setText(sha);
    };
  }, [sha, wait]);
  return <>{text}</>;
}

export function Changes({ commits }: { commits: Commit[] }) {
  const { t, lang } = useI18n();
  const list = useRef<HTMLUListElement>(null);
  const [log, setLog] = useState(false);
  useSeen(list, () => setLog(true), 0.4);
  if (!commits.length) return null;
  const date = new Intl.DateTimeFormat(lang, { day: "numeric", month: "numeric", year: "numeric", timeZone: "Europe/Ljubljana" });

  return (
    <Section id="changes" title={t.changes.title} desc={t.changes.desc} split>
      <ul ref={list} className={`commits ${log ? "is-log" : ""}`}>
        {commits.map((c, i) => (
          <li key={c.sha} className="commit" style={{ "--wait": `${i * ROW}ms` } as CSSProperties}>
            <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={c.sha.slice(0, 7)} className="link font-mono text-[0.8125rem]">
              <Hash sha={c.sha.slice(0, 7)} wait={log ? i * ROW : null} />
            </a>
            <span className="commit-text" title={c.message}>{c.title}</span>
            <span className="commit-repo">{c.repo}</span>
            <time dateTime={c.date} suppressHydrationWarning>{date.format(new Date(c.date))}</time>
          </li>
        ))}
      </ul>
    </Section>
  );
}
