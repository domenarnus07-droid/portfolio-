// © 2026 Domen Arnuš. Vse pravice pridržane.
// Kratka ocena spletne strani: osem stvari, ki se vidijo iz enega samega obiska.
import type { IncomingHttpHeaders } from "node:http";

export const CHECKS = ["https", "speed", "phone", "title", "description", "share", "gzip", "headers"] as const;
export type CheckId = (typeof CHECKS)[number];
export type Check = { id: CheckId; ok: boolean; value?: number };
export type Report = { host: string; checks: Check[] };

export const FAST = 800; // ms do prvega odgovora, meja za "dobro" po web.dev (TTFB)
const PROTECTION = ["strict-transport-security", "content-security-policy", "x-content-type-options", "x-frame-options"];

type Input = { https: boolean; redirect: string | null; ms: number; html: string; headers: IncomingHttpHeaders };

function metaTags(html: string) {
  const tags = new Map<string, string>();
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attr = (name: string) => {
      const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
      return m ? (m[1] ?? m[2] ?? m[3]).trim() : "";
    };
    const key = (attr("name") || attr("property")).toLowerCase();
    if (key && !tags.has(key)) tags.set(key, attr("content"));
  }
  return tags;
}

export function inspect({ https, redirect, ms, html, headers }: Input): Check[] {
  const source = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, "");
  const meta = metaTags(source);
  const title = source.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim() ?? "";
  const guards = PROTECTION.filter((h) => headers[h]).length;
  return [
    // Naslov brez zaklepa mora preusmeriti na varnega ali pa sploh ne odgovarjati.
    { id: "https", ok: https && (redirect === null || redirect.startsWith("https://")) },
    { id: "speed", ok: ms <= FAST, value: ms },
    { id: "phone", ok: /width\s*=\s*device-width/i.test(meta.get("viewport") ?? "") },
    { id: "title", ok: title.length >= 10 && title.length <= 70, value: title.length },
    { id: "description", ok: (meta.get("description") ?? "").length >= 40 },
    { id: "share", ok: Boolean(meta.get("og:image")) },
    { id: "gzip", ok: Boolean(headers["content-encoding"]) || html.length < 4000 },
    { id: "headers", ok: guards >= 3, value: guards },
  ];
}
