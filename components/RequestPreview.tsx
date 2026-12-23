// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Zahteva, ki jo bo poslal obrazec: telo se piše sproti, koda in čas pa
// prideta iz pravega odgovora strežnika. Okras za oči, zato je skrit bralnikom.
import { BRIEF_KEYS, type Brief } from "@/lib/brief";
import { useI18n } from "@/lib/i18n";

// Kratek opis kode HTTP; HTTP/2 ga ne pošilja več.
const REASON: Record<number, string> = { 200: "OK", 400: "Bad Request", 429: "Too Many Requests", 500: "Internal Server Error", 502: "Bad Gateway" };

type Props = {
  brief: Brief;
  name: string;
  email: string;
  message: string;
  sending: boolean;
  reply: { code: number; ms: number } | null; // koda 0 pomeni, da odgovora ni
};

const Row = ({ name, value, deep, last }: { name: string; value?: string; deep?: boolean; last?: boolean }) => (
  <p className={`${deep ? "ml-[4ch]" : "ml-[2ch]"} ${name === "message" ? "line-clamp-2" : "truncate"}`}>
    <span className="tok-key">&quot;{name}&quot;</span>:{" "}
    {value === undefined ? <span className="req-empty">null</span> : <span className="tok-str">{JSON.stringify(value)}</span>}
    {!last && ","}
  </p>
);

export function RequestPreview({ brief, name, email, message, sending, reply }: Props) {
  const { t } = useI18n();
  const c = t.contact;
  const good = reply?.code === 200;
  return (
    <div className="panel req" aria-hidden="true">
      <div className="panel-bar">
        <span><span className="tok-key">POST</span> /api/contact</span>
        <span>json</span>
      </div>
      <div className="req-body">
        <p>{"{"}</p>
        <p className="pl-[2ch]"><span className="tok-key">&quot;brief&quot;</span>: {"{"}</p>
        {BRIEF_KEYS.map((k, i) => <Row key={`${k}-${brief[k]}`} deep name={k} value={brief[k]} last={i === BRIEF_KEYS.length - 1} />)}
        <p className="pl-[2ch]">{"},"}</p>
        <Row name="name" value={name || undefined} />
        <Row name="email" value={email || undefined} />
        <Row name="message" value={message || undefined} last />
        <p>{"}"}</p>
      </div>
      <div className="panel-bar border-b-0 border-t">
        <span>{c.answer}</span>
        <span className={reply ? (good ? "text-ok" : "text-danger") : ""}>
          {sending ? c.sending : !reply ? c.waiting : reply.code ? `${reply.code} ${REASON[reply.code] ?? ""}, ${reply.ms} ms` : c.noAnswer}
        </span>
      </div>
    </div>
  );
}
