// © 2026 Domen Arnuš. Vse pravice pridržane.
// Vizitka za terminal: "curl -L <naslov strani>". Preusmeritev je v next.config.js.
import { projects } from "@/data/projects";
import { dicts } from "@/lib/dict";
import { banner } from "@/lib/banner";
import { LANGS, asLang, localHref } from "@/lib/langs";
import { siteConfig } from "@/lib/siteConfig";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((l) => ({ lang: l.code }));

const paint = (code: string) => (s: string) => `\x1b[${code}m${s}\x1b[0m`;
const blue = paint("38;5;75");
const grey = paint("38;5;245");
const green = paint("38;5;78");
const bold = paint("1");
const plain = (url: string) => url.replace(/^https?:\/\/(www\.)?|\/$/g, "");

// Besedilo v vrsticah, ki gredo v vsak terminal.
function wrap(text: string, width: number) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const line = lines[lines.length - 1];
    if (line && line.length + word.length >= width) lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines;
}

export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  const lang = asLang((await params).lang) ?? "sl";
  const t = dicts[lang];
  const wide = Math.max(...projects.map((p) => p.title.length)) + 3;
  const groups: [string, string[]][] = [
    [t.nav.services, t.services.items.map((s) => s.title)],
    [t.nav.projects, projects.map((p) => p.title.padEnd(wide) + grey(plain(p.live)))],
    [t.nav.contact, [siteConfig.email, siteConfig.phone, plain(siteConfig.url + localHref(lang, "/")), plain(siteConfig.social.github)].map((x) => blue(x))],
  ];
  const label = Math.max(...groups.map(([name]) => name.length)) + 4;
  const line = grey("─".repeat(64));
  const others = LANGS.filter((l) => l.code !== lang).map((l) => `${l.name} ${blue(localHref(l.code, "/"))}`);

  const card = [
    "",
    ...banner("DOMEN ARNUŠ"),
    "",
    ...wrap(t.hero.role, 66).map(bold),
    `${green("●")} ${t.hero.badge}`,
    line,
    ...groups.flatMap(([name, rows]) => [...rows.map((row, i) => (i ? " ".repeat(label) : grey(name.padEnd(label))) + row), ""]),
    line,
    others.join(grey("  ·  ")),
    grey(`© ${process.env.NEXT_PUBLIC_YEAR} ${siteConfig.name}. ${t.footer.rights}`),
    "",
  ];
  return new Response(card.map((row) => (row ? `  ${row}` : "")).join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
