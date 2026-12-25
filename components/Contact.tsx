// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Kontakt: neposredne povezave, zahteva v živo in obrazec (/api/contact, prek Resend).
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { BRIEF, BRIEF_KEYS, type Brief, type BriefKey } from "@/lib/brief";
import { readDraft, saveDraft } from "@/lib/draft";
import { calendarFile, callWhen, googleCalendar, isPhone, type Call } from "@/lib/call";
import { ACCEPT, MAX_BYTES, MAX_FILES } from "@/lib/files";
import { dateLocale } from "@/lib/langs";
import { prepare, type Ready } from "@/lib/shrink";
import type { Dict } from "@/lib/dict/sl";
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { onAsk, type What } from "@/lib/prefill";
import { CallPicker } from "./CallPicker";
import { Section } from "./Section";
import { ServiceIcon } from "./ServiceIcon";
import { TransitionLink } from "./TransitionLink";
import { RequestPreview } from "./RequestPreview";
import { Calendar, Check, Clip, Close, File as FileIcon, GitHub, LinkedIn, Mail, Phone, WhatsApp } from "./icons";

type Status = "idle" | "sending" | "ok" | "limit" | "failed";
type Field = "name" | "email" | "message";
// Polnjenje gumba mora biti vidno tudi, ko strežnik odgovori takoj.
const SHOW = 900;
const NOTHING = { brief: {}, note: "", lead: "" };
const EMPTY = { name: "", email: "", message: "", company: "" };

// Izbire v stavkih, s katerimi se začne sporočilo.
type BriefText = Dict["contact"]["brief"];
const option = (b: BriefText, key: BriefKey, value: string) => (b[key] as Record<string, string[]>)[value];
function compose(b: BriefText, brief: Brief, note: string) {
  const parts = BRIEF_KEYS.flatMap((k) => (brief[k] ? option(b, k, brief[k])[1] : []));
  if (note) parts.push(note);
  return parts.length ? `${b.hello} ${parts.join(" ")} ` : "";
}

export function Contact() {
  const { t, lang } = useI18n();
  const c = t.contact;
  const [form, setForm] = useState(EMPTY);
  const [ask, setAsk] = useState<{ brief: Brief; note: string; lead: string }>(NOTHING);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [reply, setReply] = useState<{ code: number; ms: number } | null>(null);
  const [sent, setSent] = useState(false); // kljukica na gumbu
  const [kept, setKept] = useState(false); // osnutek od prej
  const [files, setFiles] = useState<Ready[]>([]);
  const [fileError, setFileError] = useState("");
  const [call, setCall] = useState<Partial<Call> | null>(null); // null: klica ni v sporočilu
  const [callError, setCallError] = useState<{ when?: string; phone?: string }>({});
  const [booked, setBooked] = useState<Call | null>(null); // poslani termin, za koledar
  const opened = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    opened.current = performance.now();
    const draft = readDraft();
    if (!draft) return;
    const { name, email, message, ...rest } = draft;
    setForm({ ...EMPTY, name, email, message });
    setAsk(rest);
    setKept(true);
    opened.current -= 60_000; // obrazec je bil izpolnjen že prej, zato ni prehiter
  }, []);
  // Prazen začetni obrazec ne sme povoziti osnutka, ki se šele bere.
  useEffect(() => {
    if (form === EMPTY && ask === NOTHING) return;
    const { name, email, message } = form;
    saveDraft({ name, email, message, ...ask });
  }, [form, ask]);
  useEffect(() => {
    if (!sent) return;
    const timer = setTimeout(() => setSent(false), 4000);
    return () => clearTimeout(timer);
  }, [sent]);

  // Izbira zamenja samo začetek sporočila, ki ga je sestavil obrazec.
  // Če ga je obiskovalec popravil po svoje, ostane pri miru, nova zamisel pa
  // zamenja prejšnjo ali gre na konec.
  function choose(brief: Brief, note = ask.note) {
    const lead = compose(c.brief, brief, note);
    if (form.message.startsWith(ask.lead)) set("message", lead + form.message.slice(ask.lead.length));
    else if (note && !form.message.includes(note)) {
      const old = ask.note && form.message.includes(ask.note);
      set("message", old ? form.message.replace(ask.note, () => note) : `${form.message.trimEnd()} ${note}`);
    }
    setAsk({ brief, note, lead });
  }

  // Gumbi v ponudbi in obeh orodjih izberejo storitev in dodajo svoj stavek.
  const fromOutside = useRef({ choose, addFiles });
  fromOutside.current = { choose, addFiles };
  useEffect(() => onAsk(({ what, site, note, file }) => {
    fromOutside.current.choose({ ...ask.brief, what, ...(site && { site }) }, note ?? "");
    if (file) void fromOutside.current.addFiles([file]);
  }), [ask.brief]);

  function set(field: keyof typeof EMPTY, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    if (field !== "company") setErrors((e) => ({ ...e, [field]: undefined }));
  }

  async function addFiles(list: File[]) {
    if (!list.length) return;
    const ready = (await Promise.all(list.slice(0, MAX_FILES).map(prepare))).filter((f) => f !== null);
    const all = [...files, ...ready];
    const next = all.slice(0, MAX_FILES);
    if (next.reduce((sum, f) => sum + f.size, 0) > MAX_BYTES) return setFileError(c.files.big);
    setFiles(next);
    setFileError(ready.length < Math.min(list.length, MAX_FILES) ? c.files.bad : all.length > MAX_FILES || list.length > MAX_FILES ? c.files.many : "");
  }
  function pick(e: ChangeEvent<HTMLInputElement>) {
    void addFiles(Array.from(e.target.files ?? []));
    e.target.value = ""; // da se ista datoteka lahko izbere znova
  }
  function dropFile(file: Ready) {
    if (file.preview) URL.revokeObjectURL(file.preview);
    setFiles((all) => all.filter((f) => f !== file));
    setFileError("");
  }

  function reset() {
    files.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
    setFiles([]);
    setFileError("");
    setCall(null);
    setCallError({});
    setForm(EMPTY);
    setAsk(NOTHING);
    setKept(false);
    saveDraft({ ...EMPTY, ...NOTHING });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    const found: Partial<Record<Field, string>> = {};
    if (form.name.trim().length < 2) found.name = c.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) found.email = c.errEmail;
    // Kdor predlaga klic, sporočila ne rabi pisati.
    const message = call && form.message.trim().length < 5 ? c.call.message : form.message;
    if (message.trim().length < 5) found.message = c.errMsg;
    setErrors(found);
    const wrong = call ? { when: call.day && call.time ? undefined : c.call.errWhen, phone: isPhone(call.phone ?? "") ? undefined : c.call.errPhone } : {};
    setCallError(wrong);
    const first = (["name", "email", "message"] as const).find((f) => found[f]);
    if (first || wrong.when || wrong.phone) {
      formRef.current?.querySelector<HTMLElement>(first ? `#c-${first}` : wrong.when ? ".call button" : "#c-phone")?.focus();
      return;
    }
    const booking = call as Call | null;
    setStatus("sending");
    setReply(null);
    setSent(false);
    setBooked(null);
    const start = performance.now();
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form, message, brief: ask.brief, took: Math.round(start - opened.current), lang,
          ...(booking && { call: booking }),
          ...(files.length && { files: files.map(({ name, data }) => ({ name, data })) }),
        }),
      });
      const ms = Math.round(performance.now() - start);
      await new Promise((r) => setTimeout(r, SHOW - ms));
      setReply({ code: res.status, ms });
      if (!res.ok) return setStatus(res.status === 429 ? "limit" : "failed");
      setStatus("ok");
      setSent(true);
      setBooked(booking);
      reset();
    } catch {
      setReply({ code: 0, ms: 0 });
      setStatus("failed");
    }
  }

  const event = booked && { call: booked, title: c.call.title, details: `${c.call.details} ${booked.phone}.\n${siteConfig.url}` };
  function saveEvent() {
    const url = URL.createObjectURL(new Blob([calendarFile(event!)], { type: "text/calendar" }));
    Object.assign(document.createElement("a"), { href: url, download: "klic.ics" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const direct = [
    { href: `mailto:${siteConfig.email}`, label: c.emailLabel, value: siteConfig.email, icon: <Mail /> },
    { href: siteConfig.phoneHref, label: c.phoneLabel, value: siteConfig.phone, icon: <Phone /> },
  ];
  const social = [
    { href: siteConfig.whatsapp, label: "WhatsApp", icon: <WhatsApp /> },
    { href: siteConfig.social.linkedin, label: "LinkedIn", icon: <LinkedIn /> },
    { href: siteConfig.social.github, label: "GitHub", icon: <GitHub /> },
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

  const choice = (key: BriefKey, className: string, icon?: (v: string) => ReactNode) => (
    <div role="group" aria-labelledby={`b-${key}`}>
      <span id={`b-${key}`} className="label">{c.brief.ask[key]}</span>
      <div className={className}>
        {BRIEF[key].map((v) => {
          const on = ask.brief[key] === v;
          return (
            <button key={v} type="button" aria-pressed={on} onClick={() => choose({ ...ask.brief, [key]: on ? undefined : v })}>
              {icon?.(v)}<span>{option(c.brief, key, v)[0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <Section id="contact" title={c.title} desc={c.desc}>
      <div className="contact">
        <div className="flex min-w-0 flex-col gap-6">
          <ul className="border-t border-border">
            {direct.map((d) => (
              <li key={d.label} className="border-b border-border">
                <a href={d.href} className="contact-row">
                  <span className="contact-icon">{d.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-sm text-muted">{d.label}</span>
                    <span className="block break-words font-medium leading-snug min-[360px]:text-lg sm:text-xl">{d.value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <ul className="grid grid-cols-3 gap-2 sm:gap-3">
            {social.map((d) => (
              <li key={d.label}>
                <a href={d.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost contact-social">{d.icon} {d.label}</a>
              </li>
            ))}
          </ul>
          <RequestPreview brief={ask.brief} name={form.name} email={form.email} message={form.message} call={call} files={files.map((f) => f.name)} sending={status === "sending"} reply={reply} />
        </div>

        <form ref={formRef} onSubmit={submit} noValidate className="contact-form"
          onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); }}
          onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); void addFiles(Array.from(e.dataTransfer.files)); } }}>
          {/* Skrito polje: izpolnijo ga samo roboti. */}
          <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true"
            className="absolute -left-[9999px] h-0 w-0 opacity-0" value={form.company} onChange={(e) => set("company", e.target.value)} />
          {choice("what", "picks", (v) => <ServiceIcon id={v as What} />)}
          <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
            {choice("when", "segment")}
            {choice("site", "segment")}
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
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
          <div className="extras">
            <label className="btn btn-ghost">
              <Clip /> {c.files.add}
              <input type="file" multiple accept={ACCEPT} className="sr-only" onChange={pick} />
            </label>
            <button type="button" className="btn btn-ghost" aria-expanded={Boolean(call)} onClick={() => { setCall(call ? null : {}); setCallError({}); }}>
              <Calendar /> {call ? c.call.close : c.call.open}
            </button>
            {(files.length > 0 || fileError) && (
              <div className="col-span-full">
                <ul className="files">
                  {files.map((f) => (
                    <li key={f.data.slice(0, 24) + f.name + f.size}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {f.preview ? <img src={f.preview} alt="" /> : <span><FileIcon /></span>}
                      <span className="min-w-0 flex-1 truncate">{f.name}</span>
                      <span className="shrink-0 font-mono text-xs text-muted">{Math.max(1, Math.round(f.size / 1000))} kB</span>
                      <button type="button" aria-label={`${c.files.remove}: ${f.name}`} onClick={() => dropFile(f)}><Close /></button>
                    </li>
                  ))}
                </ul>
                <p role="status" className={`mt-2 text-sm ${fileError ? "text-danger" : "text-muted"}`}>{fileError || c.files.types}</p>
              </div>
            )}
            {call && <div className="col-span-full"><CallPicker call={call} error={callError} onChange={(next) => { setCall(next); setCallError({}); }} /></div>}
          </div>
          <div>
            <button type="submit" aria-disabled={status === "sending"}
              className={`btn btn-primary btn-send ${status === "sending" ? "is-sending" : ""} ${sent ? "is-sent" : ""}`}>
              {sent ? <><Check /> {c.sent}</> : status === "sending" ? c.sending : c.send}
            </button>
            {kept && (
              <p className="mt-3 text-sm text-muted">{c.draft} <button type="button" className="link" onClick={() => { reset(); setErrors({}); }}>{c.draftClear}</button></p>
            )}
            <p className="mt-3 text-sm text-muted">{c.privacy} <TransitionLink href="/zasebnost" className="link">{c.privacyLink}</TransitionLink></p>
            <div role="status" className="text-sm font-medium [&>p]:mt-4">
              {status === "ok" && <p className="text-ok">{c.ok}{booked && ` ${c.call.sent} ${callWhen(booked, dateLocale(lang))}.`}</p>}
              {status === "ok" && event && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button type="button" className="btn btn-ghost" onClick={saveEvent}><Calendar /> {c.call.save}</button>
                  <a className="btn btn-ghost" href={googleCalendar(event)} target="_blank" rel="noopener noreferrer">Google Calendar</a>
                </div>
              )}
              {status === "limit" && <p className="text-danger">{c.errLimit}</p>}
              {status === "failed" && (
                <p className="text-danger">{c.errSend} <a className="underline" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.</p>
              )}
            </div>
          </div>
        </form>
      </div>
    </Section>
  );
}
