"use client";

// Zadnji commiti z GitHuba. Podatke pripravi strežnik (lib/github.ts).
import type { Commit } from "@/lib/github";
import { useI18n } from "@/lib/i18n";
import { Section } from "./Section";

export function Changes({ commits }: { commits: Commit[] }) {
  const { t, lang } = useI18n();
  if (!commits.length) return null;
  const date = new Intl.DateTimeFormat(lang, { day: "numeric", month: "numeric", year: "numeric", timeZone: "Europe/Ljubljana" });

  return (
    <Section id="changes" title={t.changes.title} desc={t.changes.desc} split>
      <ul className="self-start border-b border-border">
        {commits.map((c) => (
          <li key={c.sha} className="commit">
            <a href={c.url} target="_blank" rel="noopener noreferrer" className="link font-mono text-[0.8125rem]">{c.sha.slice(0, 7)}</a>
            <span className="commit-text" title={c.message}>{c.title}</span>
            <span className="commit-repo">{c.repo}</span>
            <time dateTime={c.date} suppressHydrationWarning>{date.format(new Date(c.date))}</time>
          </li>
        ))}
      </ul>
    </Section>
  );
}
