// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Kontakt: neposredne povezave in obrazec (pošlje na /api/contact prek Resend).
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BRIEF, BRIEF_KEYS, type Brief, type BriefKey } from "@/lib/brief";
import type { Dict } from "@/lib/dict/sl";
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { onAsk } from "@/lib/prefill";
import { Section } from "./Section";
import { Check, GitHub, LinkedIn, Mail, Phone, WhatsApp } from "./icons";

type Status = "idle" | "sending" | "ok" | "limit" | "failed";
type Field = "name" | "email" | "message";
// Polnjenje gumba mora biti vidno tudi, ko strežnik odgovori takoj.
const SHOW = 900;
// Kratek opis kode HTTP; HTTP/2 ga ne pošilja več.
const REASON: Record<number, string> = { 200: "OK", 400: "Bad Request", 429: "Too Many Requests", 500: "Internal Server Error", 502: "Bad Gateway" };
const EMPTY = { name: "", email: "", message: "", company: "" };

// Izbire v stavkih, s katerimi se začne sporočilo.
type BriefText = Dict["contact"]["brief"];
const option = (b: BriefText, key: BriefKey, value: string) => (b[key] as Record<string, string[]>)[value];
function compose(b: BriefText, brief: Brief) {
  const parts = BRIEF_KEYS.flatMap((k) => (brief[k] ? option(b, k, brief[k])[1] : []));
  return parts.length ? `${b.hello} ${parts.join(" ")} ` : "";
}

export function Contact() {
  const { t } = useI18n();
  const c = t.contact;
  const [form, setForm] = useState(EMPTY);
  const [ask, setAsk] = useState<{ brief: Brief; lead: string }>({ brief: {}, lead: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [reply, setReply] = useState<{ code: number; ms: number } | null>(null);
  const [sent, setSent] = useState(false); // kljukica na gumbu
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!sent) return;
    const timer = setTimeout(() => setSent(false), 4000);
    return () => clearTimeout(timer);
  }, [sent]);

  // Izbira zamenja samo začetek sporočila, ki ga je sestavil obrazec.
  // Če ga je obiskovalec popravil po svoje, ostane sporočilo pri miru.
  function choose(brief: Brief) {
    const lead = compose(c.brief, brief);
    if (form.message.startsWith(ask.lead)) set("message", lead + form.message.slice(ask.lead.length));
    setAsk({ brief, lead });
  }

  // Gumb "Povprašaj" v ponudbi izbere storitev.
  const fromServices = useRef(choose);
  fromServices.current = choose;
  useEffect(() => onAsk((what) => fromServices.current({ ...ask.brief, what })), [ask.brief]);

  function set(field: keyof typeof EMPTY, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    if (field !== "company") setErrors((e) => ({ ...e, [field]: undefined }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    const found: Partial<Record<Field, string>> = {};
    if (form.name.trim().length < 2) found.name = c.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) found.email = c.errEmail;
    if (form.message.trim().length < 5) found.message = c.errMsg;
    setErrors(found);
    const first = (["name", "email", "message"] as const).find((f) => found[f]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#c-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    setReply(null);
    setSent(false);
    const start = performance.now();
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, brief: ask.brief }),
      });
      const ms = Math.round(performance.now() - start);
      await new Promise((r) => setTimeout(r, SHOW - ms));
      setReply({ code: res.status, ms });
      if (!res.ok) return setStatus(res.status === 429 ? "limit" : "failed");
      setStatus("ok");
      setSent(true);
      setForm(EMPTY);
      setAsk({ brief: {}, lead: "" });
    } catch {
      setReply({ code: 0, ms: 0 });
      setStatus("failed");
    }
  }

  const direct = [
    { href: `mailto:${siteConfig.email}`, label: c.emailLabel, value: siteConfig.email, icon: <Mail /> },
    { href: siteConfig.phoneHref, label: c.phoneLabel, value: siteConfig.phone, icon: <Phone /> },
    { href: siteConfig.whatsapp, label: "WhatsApp", value: siteConfig.phone, icon: <WhatsApp /> },
    { href: siteConfig.social.linkedin, label: "LinkedIn", value: "Domen Arnuš", icon: <LinkedIn /> },
    { href: siteConfig.social.github, label: "GitHub", value: "domenarnus07-droid", icon: <GitHub /> },
  ];

  const field = (name: Field) => ({
    id: `c-${name}`,
    name,
    value: form[name],
    className: "field",
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `c-${name}-err` : undefined,
    onChange: (e: { target: { value: string } }) => set(name, e.target.value),
  });
  const error = (name: Field) =>
    errors[name] && <p id={`c-${name}-err`} className="mt-1.5 text-sm text-danger">{errors[name]}</p>;

  return (
    <Section id="contact" title={c.title} desc={c.desc}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-[5vw]">
        <ul className="divide-y divide-border self-start border-y border-border">
          {direct.map((d) => (
            <li key={d.label}>
              <a href={d.href} className="contact-row" {...(d.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                <span className="text-primary">{d.icon}</span>
                <span className="w-[4.75rem] shrink-0 text-sm text-muted">{d.label}</span>
                <span className="min-w-0 break-words font-medium">{d.value}</span>
              </a>
            </li>
          ))}
        </ul>

        <form ref={formRef} onSubmit={submit} noValidate className="relative space-y-5">
          {/* Skrito polje: izpolnijo ga samo roboti. */}
          <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true"
            className="absolute -left-[9999px] h-0 w-0 opacity-0" value={form.company} onChange={(e) => set("company", e.target.value)} />
          <div className="brief">
            {BRIEF_KEYS.map((key) => (
              <div key={key} role="group" aria-labelledby={`b-${key}`}>
                <span id={`b-${key}`} className="text-sm font-medium">{c.brief.ask[key]}</span>
                <div className="flex flex-wrap gap-2">
                  {BRIEF[key].map((v) => {
                    const on = ask.brief[key] === v;
                    return (
                      <button key={v} type="button" className="chip" aria-pressed={on}
                        onClick={() => choose({ ...ask.brief, [key]: on ? undefined : v })}>
                        {option(c.brief, key, v)[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="label">{c.name}</label>
              <input type="text" autoComplete="name" maxLength={100} placeholder={c.namePh} {...field("name")} />
              {error("name")}
            </div>
            <div>
              <label htmlFor="c-email" className="label">{c.email}</label>
              <input type="email" autoComplete="email" maxLength={200} placeholder={c.emailPh} {...field("email")} />
              {error("email")}
            </div>
          </div>
          <div>
            <label htmlFor="c-message" className="label">{c.message}</label>
            <textarea rows={5} maxLength={5000} placeholder={c.messagePh} {...field("message")} />
            {error("message")}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="submit" aria-disabled={status === "sending"}
              className={`btn btn-primary btn-send ${status === "sending" ? "is-sending" : ""} ${sent ? "is-sent" : ""}`}>
              {sent ? <><Check /> {c.sent}</> : status === "sending" ? c.sending : c.send}
            </button>
            {/* Prava zahteva: koda in čas prideta iz odgovora strežnika. */}
            <p className="font-mono text-[0.8125rem] text-muted">
              <span className="tok-key">POST</span> /api/contact{" "}
              {reply && (reply.code
                ? <><span className={reply.code === 200 ? "text-ok" : "text-danger"}>{reply.code} {REASON[reply.code]}</span> {reply.ms} ms</>
                : <span className="text-danger">{c.noAnswer}</span>)}
            </p>
          </div>
          <div role="status" className="text-sm font-medium">
            {status === "ok" && <p className="text-ok">{c.ok}</p>}
            {status === "limit" && <p className="text-danger">{c.errLimit}</p>}
            {status === "failed" && (
              <p className="text-danger">{c.errSend} <a className="underline" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.</p>
            )}
          </div>
        </form>
      </div>
    </Section>
  );
}
