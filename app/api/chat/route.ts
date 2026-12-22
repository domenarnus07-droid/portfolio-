// Klepetalni pomočnik. Če je nastavljen GROQ_API_KEY, odgovarja model,
// sicer odgovori iz podatkov na strani (brez ključa in stroškov).
import { NextResponse } from "next/server";
import { projects, skillGroups } from "@/data/projects";
import { en } from "@/lib/dict/en";
import { hr } from "@/lib/dict/hr";
import { sl } from "@/lib/dict/sl";
import type { Lang } from "@/lib/i18n";
import { createRateLimit } from "@/lib/rateLimit";
import { siteConfig } from "@/lib/siteConfig";

const limited = createRateLimit(20, 5 * 60 * 1000);
const dicts = { sl, en, hr };
const languageName = { sl: "slovenščini", en: "angleščini", hr: "hrvaščini" };
const skills = Object.values(skillGroups).flat().join(", ");

const projectList = (lang: Lang) =>
  projects.map((p) => `${p.title}: ${dicts[lang].items[p.id].short}`).join("\n\n");
const contact = `${siteConfig.email}\n${siteConfig.phone}`;

function fallbackReply(message: string, lang: Lang): string {
  const t = dicts[lang];
  const m = message.toLowerCase();
  if (/kontakt|contact|mail|po[sš]t|telefon|phone|pi[sš]i|write|call|pokli/.test(m)) return contact;
  if (/cen[aeio]|price|cost|cijen|ponudb|ponud|service|storit|izdela|trgovin|store|shop/.test(m)) {
    return `${t.services.desc}\n\n${t.services.items.map((s) => `${s.title}: ${s.text}`).join("\n\n")}`;
  }
  if (/projek|project|delo|work|rad|naredil/.test(m)) return projectList(lang);
  if (/tehnolog|technolog|znanj|znaš|skill|vje[sš]tin|orodj|program/.test(m)) return `${skills}.`;
  if (/kdo|who|tko|domen|o meni|about/.test(m)) return t.about.p.join("\n\n");
  return `${t.chatbot.greeting}\n\n${contact}`;
}

const systemPrompt = (lang: Lang) => `Si pomočnik na strani razvijalca ${siteConfig.name}.
Odgovarjaj kratko in v ${languageName[lang]}. Pomagaj obiskovalcu izvedeti o Domnu, njegovih
projektih, znanju in ponudbi. Cen ne navajaj in si ničesar ne izmišljaj: če nečesa ni
v podatkih, predlagaj, naj obiskovalec Domnu piše.
Podatki:
${dicts[lang].about.p.join(" ")}
Znanje: ${skills}
Ponudba: ${dicts[lang].services.items.map((s) => `${s.title}: ${s.text}`).join(" ")}
Kontakt: ${contact}
Projekti:
${projectList(lang)}`;

type Msg = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  if (limited(request)) return NextResponse.json({ error: "Preveč sporočil." }, { status: 429 });

  let messages: Msg[];
  let lang: Lang;
  try {
    const body = await request.json();
    lang = body.lang === "en" || body.lang === "hr" ? body.lang : "sl";
    messages = (Array.isArray(body.messages) ? body.messages : [])
      .slice(-8)
      .map((m: Partial<Msg>) => ({
        role: m?.role === "assistant" ? "assistant" : "user",
        content: String(m?.content ?? "").slice(0, 1000),
      }));
  } catch {
    return NextResponse.json({ error: "Neveljavna zahteva." }, { status: 400 });
  }
  const last = [...messages].reverse().find((m) => m.role === "user")?.content;
  if (!last) return NextResponse.json({ error: "Manjkajo sporočila." }, { status: 400 });

  const fallback = () => NextResponse.json({ reply: fallbackReply(last, lang) });
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return fallback();

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        max_tokens: 400,
        temperature: 0.4,
        messages: [{ role: "system", content: systemPrompt(lang) }, ...messages],
      }),
    });
    if (!res.ok) {
      console.error("Groq:", res.status);
      return fallback();
    }
    const reply = (await res.json())?.choices?.[0]?.message?.content;
    return reply ? NextResponse.json({ reply }) : fallback();
  } catch (err) {
    console.error("Groq:", err);
    return fallback();
  }
}
