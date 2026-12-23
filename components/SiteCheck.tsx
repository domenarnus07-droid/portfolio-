// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// "Preveri svojo stran": naslov pošlje na /api/check, odgovor je krog z oceno
// in osem ploščic. Gumb na koncu odnese najdene težave v kontaktni obrazec.
import { useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { askFor } from "@/lib/prefill";
import { CHECKS, type CheckId, type Report } from "@/lib/siteCheck";
import { siteConfig } from "@/lib/siteConfig";
import { Section } from "./Section";
import { Check, Close, Globe /* , Download */ } from "./icons";

const ICONS: Record<CheckId, ReactNode> = {
  https: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3M12 14.5v2" /></>,
  speed: <><path d="M4.5 18a9 9 0 1 1 15 0" /><path d="m12 13 4-5" /><circle cx="12" cy="13.5" r="1.5" /></>,
  phone: <><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M11 18h2" /></>,
  title: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M8 9h5M8 12h3" /></>,
  description: <path d="M4 6h16M4 10.5h16M4 15h16M4 19.5h9" />,
  share: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="10" r="1.5" /><path d="m3.5 17 5-4 3.5 3 3.5-4 5 5" /></>,
  gzip: <path d="M12 3v6M9 6.5l3 3 3-3M12 21v-6M9 17.5l3-3 3 3M4 12h16" />,
  headers: <><path d="M12 3 5 6v5.5c0 4.5 3 7.5 7 9.5 4-2 7-5 7-9.5V6z" /><path d="m9 12 2.2 2.2L15.2 10" /></>,
};

const MINE = new URL(siteConfig.url).host;
const lower = (s: string) => s[0].toLowerCase() + s.slice(1);
type Problem = "address" | "unreachable" | "asleep" | "limit";

export function SiteCheck() {
  const { t, lang } = useI18n();
  const c = t.check;
  const [address, setAddress] = useState("");
  const [state, setState] = useState<"idle" | "running" | Problem | Report>("idle");
  // Prenos poročila PDF (lib/report) je zaenkrat izklopljen. Za vklop odkomentiraj
  // vse štiri dele z "paper" v tej datoteki in ikono Download v uvozu.
  // const [paper, setPaper] = useState<"" | "making" | "failed">("");
  const report = typeof state === "object" ? state : null;
  const problem = typeof state === "string" && state !== "idle" && state !== "running" ? state : null;
  const result = (id: CheckId) => report?.checks.find((x) => x.id === id);
  const wrong = report?.checks.filter((x) => !x.ok) ?? [];

  function submit(e: FormEvent) {
    e.preventDefault();
    run(address);
  }

  async function run(address: string) {
    if (state === "running") return;
    if (!address.includes(".")) return setState("address");
    setState("running");
    // setPaper("");
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      setState(res.ok ? await res.json() : res.status === 400 ? "address" : res.status === 429 ? "limit" : res.status === 503 ? "asleep" : "unreachable");
    } catch {
      setState("unreachable");
    }
  }

  // Pisec PDF, njegovi pisavi in razlage se naložijo šele ob kliku.
  // async function download() {
  //   if (!report || paper === "making") return;
  //   setPaper("making");
  //   try {
  //     await (await import("@/lib/report")).downloadReport(report, lang, c.items);
  //     setPaper("");
  //   } catch {
  //     setPaper("failed");
  //   }
  // }

  const note = report && `${c.mine}: ${report.host}.${wrong.length ? ` ${c.repair}: ${wrong.map((x) => lang === "de" ? c.items[x.id][0] : lower(c.items[x.id][0])).join(", ")}.` : ""}`;

  return (
    <Section id="check" title={c.title} desc={c.desc}>
      <div className={`check ${state === "running" ? "is-running" : ""} ${report ? (wrong.length ? "is-bad" : "is-ok") : ""}`} aria-busy={state === "running"}>
        {/* Okno brskalnika: naslovna vrstica je obrazec. */}
        <form onSubmit={submit} noValidate className="check-bar">
          <span className="check-dots" aria-hidden="true"><i /><i /><i /></span>
          <label htmlFor="check-address" className="sr-only">{c.label}</label>
          <span className="check-field">
            <Globe />
            <input id="check-address" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} maxLength={300}
              placeholder={c.sample} value={address} aria-invalid={Boolean(problem)} aria-describedby="check-problem"
              onChange={(e) => { setAddress(e.target.value); if (problem) setState("idle"); }} />
          </span>
          <button type="submit" className="btn btn-primary" aria-disabled={state === "running"}>{state === "running" ? c.running : c.run}</button>
        </form>
        <p id="check-problem" role="status" className="check-problem">{problem && c.errors[problem]}</p>

        <div className="check-body">
          <div className="check-score">
            <div className="check-ring" key={report ? "done" : "wait"}>
              <svg viewBox="0 0 200 200" aria-hidden="true">
                {CHECKS.map((id, i) => {
                  const found = result(id);
                  return <circle key={id} cx="100" cy="100" r="88" pathLength={8} strokeDashoffset={-i} className={found && (found.ok ? "is-ok" : "is-bad")} style={{ "--i": i } as CSSProperties} />;
                })}
              </svg>
              <p role="status">
                <b>{report ? <>{CHECKS.length - wrong.length}<small>/{CHECKS.length}</small></> : CHECKS.length}</b>
                <span>{report ? c.score : c.count}</span>
              </p>
            </div>
            <p className="check-host">{report ? report.host : c.quiet}</p>
            {!report && <button type="button" className="btn btn-ghost w-full" aria-disabled={state === "running"} onClick={() => { setAddress(MINE); run(MINE); }}>{c.try}</button>}
            {report && (wrong.length > 0
              ? <a href="#contact" className="btn btn-primary w-full" onClick={() => askFor({ what: "vzdrzevanje", site: "da", note: note! })}>{c.fix}</a>
              : <p className="text-ok">{c.clean}</p>)}
            {/* {report && <button type="button" className="btn btn-ghost -mt-1 w-full" aria-disabled={paper === "making"} onClick={download}><Download /> {paper === "making" ? c.reporting : c.report}</button>}
                {paper === "failed" && <p role="status" className="text-sm text-danger">{c.noReport}</p>} */}
          </div>

          <ul className="check-tiles" key={report ? "done" : "wait"}>
            {CHECKS.map((id, i) => {
              const found = result(id);
              const [name, what, good, bad] = c.items[id];
              const value = !found ? "" : id === "speed" ? `${found.value} ms. ` : "";
              return (
                <li key={id} className={found && (found.ok ? "is-ok" : "is-bad")} style={{ "--i": i } as CSSProperties}>
                  <span className="check-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[id]}</svg></span>
                  <p><b>{name}</b><span>{found ? `${value}${found.ok ? good : bad}${id === "headers" && !found.ok ? ` ${found.value}.` : ""}` : what}</span></p>
                  {found && <span className="check-mark">{found.ok ? <Check /> : <Close />}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}
