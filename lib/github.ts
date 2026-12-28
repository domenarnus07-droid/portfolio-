// © 2026 Domen Arnuš. Vse pravice pridržane.
// Zadnji commiti iz javnih repozitorijev, prebrani na strežniku. Vir je javni
// Atom feed, ker ima API brez prijave prenizko omejitev za skupne strežnike.
import { projects } from "@/data/projects";
import type { Lang } from "./langs";
import { siteConfig } from "./siteConfig";

export type Commit = { sha: string; title: string; message: string; repo: string; date: string; day: Record<Lang, string>; url: string };

// Datum se oblikuje tu, ker je Intl v brskalniku med odpiranjem strani počasen.
const format = (lang: Lang) =>
  new Intl.DateTimeFormat(lang, { day: "numeric", month: "numeric", year: "numeric", timeZone: "Europe/Ljubljana" });
const FORMATS = { sl: format("sl"), en: format("en"), hr: format("hr"), de: format("de") };
function day(date: string): Commit["day"] {
  const d = new Date(date);
  return { sl: FORMATS.sl.format(d), en: FORMATS.en.format(d), hr: FORMATS.hr.format(d), de: FORMATS.de.format(d) };
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (s: string) =>
  s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, dec, hex, name) =>
    dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : ENTITIES[name] ?? all);

// Dolgo sporočilo skrajša na prvo misel: brez oklepajev in naštevanja za ločilom.
// Cel zapis ostane na GitHubu in v namigu vrstice.
function headline(message: string) {
  const plain = message.replace(/\s*\([^)]*\)?/g, "").trim();
  const first = plain.split(/[;,]\s| \+ /)[0].trim();
  // »Večjezičnost SL/EN/HR: slovar, kontekst, …« je naslov s seznamom, zato ostane naslov.
  const [title] = first.split(/:\s/);
  return first !== plain && title.length > 12 ? title : first || message;
}

async function fromRepo(url: string): Promise<Commit[]> {
  const res = await fetch(`${url}/commits.atom`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const repo = url.split("/").pop()!.replace(/-$/, "");
  return (await res.text()).split("<entry>").slice(1).flatMap((entry) => {
    const sha = entry.match(/Commit\/([\da-f]{40})/)?.[1];
    // Naslov v feedu je skrajšan, celo sporočilo je v vsebini znotraj <pre>.
    const text = decode(entry.match(/<content[^>]*>([\s\S]*?)<\/content>/)?.[1] ?? "").match(/<pre[^>]*>([^\n<]+)/)?.[1];
    const date = entry.match(/<updated>([^<]+)/)?.[1];
    if (!sha || !text || !date) return [];
    const message = decode(text).trim();
    // Združitve vej obiskovalcu ne povedo ničesar.
    return message.startsWith("Merge ") ? [] : [{ sha, title: headline(message), message, repo, date, day: day(date), url: `${url}/commit/${sha}` }];
  });
}

// Če GitHub ne odgovori, je seznam krajši ali prazen in razdelek se skrije.
export async function latestCommits(count = 6): Promise<{ latest: Commit[]; site: Commit[] }> {
  const repos = [siteConfig.repo, ...projects.map((p) => p.github).filter(Boolean)];
  const results = await Promise.allSettled(repos.map(fromRepo));
  const lists = results.map((r) => (r.status === "fulfilled" ? r.value : []));
  return {
    latest: lists.flat().sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, count),
    site: lists[0].slice(0, count), // samo ta stran, za "git pull" v terminalu
  };
}
