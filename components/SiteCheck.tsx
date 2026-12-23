// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// "Preveri svojo stran": naslov pošlje na /api/check, odgovori se izpišejo kot
// izid testov. Gumb na koncu odnese najdene težave v kontaktni obrazec.
import { useState, type CSSProperties, type FormEvent } from "react";
import { useI18n } from "@/lib/i18n";
import { askFor } from "@/lib/prefill";
import { CHECKS, type Report } from "@/lib/siteCheck";
import { Section } from "./Section";
import { Check, Close } from "./icons";

const lower = (s: string) => s[0].toLowerCase() + s.slice(1);
type Problem = "address" | "unreachable" | "asleep" | "limit";

export function SiteCheck() {
  const { t } = useI18n();
  const c = t.check;
  const [address, setAddress] = useState("");
  const [state, setState] = useState<"idle" | "running" | Problem | Report>("idle");
  const report = typeof state === "object" ? state : null;
  const problem = typeof state === "string" && state !== "idle" && state !== "running" ? state : null;
  const wrong = report?.checks.filter((x) => !x.ok) ?? [];

  async function run(e: FormEvent) {
    e.preventDefault();
    if (state === "running") return;
    if (!address.includes(".")) return setState("address");
    setState("running");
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

  const note = report && `${c.mine}: ${report.host}.${wrong.length ? ` ${c.repair}: ${wrong.map((x) => lower(c.items[x.id][0])).join(", ")}.` : ""}`;

  return (
    <Section id="check" title={c.title} desc={c.desc} split>
      <div>
        <form onSubmit={run} noValidate>
          <label htmlFor="check-address" className="label">{c.label}</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input id="check-address" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} maxLength={300}
              className="field sm:flex-1" placeholder="podjetje.si" value={address} aria-invalid={Boolean(problem)} aria-describedby="check-problem"
              onChange={(e) => { setAddress(e.target.value); if (problem) setState("idle"); }} />
            <button type="submit" className="btn btn-primary min-h-12 sm:min-w-36" aria-disabled={state === "running"}>{state === "running" ? c.running : c.run}</button>
          </div>
          <p id="check-problem" role="status" className="text-sm text-danger [&:not(:empty)]:mt-2">{problem && c.errors[problem]}</p>
        </form>

        <div className={`panel checks mt-6 ${state === "running" ? "is-running" : ""}`} aria-busy={state === "running"}>
          <p className="panel-bar" role="status">
            <span className="truncate">{report ? report.host : t.nav.check.toLowerCase() + ".ts"}</span>
            {report && <span className={`shrink-0 ${wrong.length ? "" : "text-ok"}`}>{report.checks.length - wrong.length} {c.of} {report.checks.length} {c.score}</span>}
          </p>
          <ul key={report ? "done" : "wait"}>
            {CHECKS.map((id, i) => {
              const found = report?.checks.find((x) => x.id === id);
              const [name, good, bad] = c.items[id];
              const value = found?.value === undefined ? "" : id === "speed" ? ` ${found.value} ms.` : id === "headers" && !found.ok ? ` ${found.value}.` : "";
              return (
                <li key={id} className={found ? (found.ok ? "is-ok" : "is-bad") : ""} style={{ "--i": i } as CSSProperties}>
                  <span className="checks-mark">{found && (found.ok ? <Check /> : <Close />)}</span>
                  <span className="checks-name">{name}</span>
                  <span className="checks-text">{found && (id === "speed" ? <>{found.value} ms. {found.ok ? good : bad}</> : <>{found.ok ? good : bad}{value}</>)}</span>
                </li>
              );
            })}
          </ul>
        </div>
        {report && wrong.length > 0 && (
          <a href="#contact" className="btn btn-ghost mt-5" onClick={() => askFor({ what: "vzdrzevanje", site: "da", note: note! })}>{c.fix}</a>
        )}
      </div>
    </Section>
  );
}
