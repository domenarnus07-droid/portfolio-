// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Zahteva, ki jo bo poslal obrazec: telo se piše sproti. Ob pošiljanju se vrstice
// spremenijo v svoje prave bajte (UTF-8) in odtečejo, svetla pika odnese zahtevo do
// strežnika in se vrne z njegovim pravim odgovorom. Okras, zato je skrit bralnikom.
import type { CSSProperties } from "react";
import { BRIEF_KEYS, type Brief } from "@/lib/brief";
import type { Call } from "@/lib/call";
import { useI18n } from "@/lib/i18n";

// Kratek opis kode HTTP; HTTP/2 ga ne pošilja več.
const REASON: Record<number, string> = { 200: "OK", 400: "Bad Request", 403: "Forbidden", 429: "Too Many Requests", 500: "Internal Server Error" };

type Props = {
  brief: Brief;
  name: string;
  email: string;
  message: string;
  call: Partial<Call> | null;
  files: string[];
  sending: boolean;
  reply: { code: number; ms: number } | null; // koda 0 pomeni, da odgovora ni
};
type Line = { depth: number; key?: string; value?: string | null; end: string };

const bytes = (text: string) =>
  Array.from(new TextEncoder().encode(text).slice(0, 40), (b) => b.toString(16).padStart(2, "0")).join(" ");

const plain = ({ key, value, end }: Line) =>
  `${key ? `"${key}": ` : ""}${value === undefined ? "" : JSON.stringify(value)}${end}`;

export function RequestPreview({ brief, name, email, message, call, files, sending, reply }: Props) {
  const { t } = useI18n();
  const c = t.contact;
  const good = reply?.code === 200;
  const lines: Line[] = [
    { depth: 0, end: "{" },
    { depth: 1, key: "brief", end: "{" },
    ...BRIEF_KEYS.map((k, i) => ({ depth: 2, key: k, value: brief[k] ?? null, end: i < BRIEF_KEYS.length - 1 ? "," : "" })),
    { depth: 1, end: "}," },
    { depth: 1, key: "name", value: name || null, end: "," },
    { depth: 1, key: "email", value: email || null, end: "," },
    { depth: 1, key: "message", value: message || null, end: call || files.length ? "," : "" },
    ...(call ? [{ depth: 1, key: "call", value: [call.day, call.time].filter(Boolean).join(" ") || null, end: files.length ? "," : "" }] : []),
    ...(files.length ? [{ depth: 1, key: "files", value: files.join(", "), end: "" }] : []),
    { depth: 0, end: "}" },
  ];

  return (
    <div className={`panel req ${sending ? "is-sending" : reply ? "is-back" : ""}`} aria-hidden="true">
      <div className="panel-bar">
        <span><span className="tok-key">POST</span> /api/contact</span>
        <span>json</span>
      </div>
      <div className="req-body">
        {lines.map((l, i) => (
          <div key={i} className="req-line" style={{ "--i": i, marginLeft: `${l.depth * 2}ch` } as CSSProperties}>
            <p className={l.key === "message" ? "line-clamp-2" : "truncate"}>
              {l.key && <><span className="tok-key">&quot;{l.key}&quot;</span>: </>}
              {l.value !== undefined && <span className={l.value === null ? "req-empty" : "tok-str"}>{JSON.stringify(l.value)}</span>}
              {l.end}
            </p>
            {sending && <p className="req-bytes">{bytes(plain(l))}</p>}
          </div>
        ))}
      </div>
      <div className={`panel-bar req-wire ${reply ? (good ? "text-ok" : "text-danger") : ""}`}>
        <span key={sending ? "go" : "back"} className="req-status">
          {sending ? c.sending : !reply ? c.waiting : reply.code ? `${reply.code} ${REASON[reply.code] ?? ""}, ${reply.ms} ms` : c.noAnswer}
        </span>
        <span className="req-track"><span className="req-packet" /></span>
        <span className="req-server">{c.server}</span>
      </div>
    </div>
  );
}
