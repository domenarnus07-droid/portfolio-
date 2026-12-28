// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Izbira termina za klic: dan, ura in telefon. Odpre se šele na klik, zato datumi
// niso del vnaprej pripravljene strani.
import { useState } from "react";
import { freeDays, HOURS, type Call } from "@/lib/call";
import { useI18n } from "@/lib/i18n";
import { dateLocale } from "@/lib/langs";

type Props = { call: Partial<Call>; onChange: (call: Partial<Call>) => void; error?: { when?: string; phone?: string } };

export function CallPicker({ call, onChange, error = {} }: Props) {
  const { t, lang } = useI18n();
  const c = t.contact.call;
  const [days] = useState(() => freeDays());
  const name = (day: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${day}T12:00:00Z`).toLocaleDateString(dateLocale(lang), { ...options, timeZone: "UTC" });

  return (
    <div className="call">
      <div role="group" aria-label={c.day} className="call-days">
        {days.map((d) => (
          <button key={d} type="button" aria-pressed={call.day === d} onClick={() => onChange({ ...call, day: d })}>
            <span>{name(d, { weekday: "short" })}</span> <b>{name(d, { day: "numeric", month: "numeric" })}</b>
          </button>
        ))}
      </div>
      <div role="group" aria-label={c.time} className="segment">
        {HOURS.map((h) => (
          <button key={h} type="button" aria-pressed={call.time === h} onClick={() => onChange({ ...call, time: h })}>{h}</button>
        ))}
      </div>
      {error.when && <p id="c-when-err" className="text-sm text-danger">{error.when}</p>}
      <div>
        <label htmlFor="c-phone" className="label">{c.phone}</label>
        <input id="c-phone" type="tel" autoComplete="tel" maxLength={30} placeholder="+386 …" className="field" value={call.phone ?? ""}
          aria-invalid={Boolean(error.phone)} aria-describedby={error.phone ? "c-phone-err" : undefined}
          onChange={(e) => onChange({ ...call, phone: e.target.value })} />
        {error.phone && <p id="c-phone-err" className="mt-1.5 text-sm text-danger">{error.phone}</p>}
      </div>
      <p className="text-sm text-muted">{c.note}</p>
    </div>
  );
}
