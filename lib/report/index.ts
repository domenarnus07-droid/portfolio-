// © 2026 Domen Arnuš. Vse pravice pridržane.
// Poročilo za stranko: ena stran A4 z oceno, popravki in kontaktom. PDF nastane v brskalniku.
import type { Dict } from "../dict/sl";
import { localHref, type Lang } from "../langs";
import type { Report } from "../siteCheck";
import { siteConfig } from "../siteConfig";
import { A4, Page, readFont } from "./pdf";
import { texts } from "./texts";

const INK = "#0b0e16", TEXT = "#1c2331", MUTED = "#5b6578", LINE = "#dfe4ec", PALE = "#98a2b6", WHITE = "#ffffff";
const BLUE = "#6eacfc", GOOD = "#1a8a55", GOOD_ON_INK = "#4fd08c", BAD = "#d0342c", BAD_ON_INK = "#ff7b72";
const LEFT = 48, RIGHT = A4.w - LEFT, WIDTH = RIGHT - LEFT, TOP = 164, FOOT = A4.h - 84;

const font = async (weight: number) => {
  const res = await fetch(`/fonts/porocilo-${weight}.ttf`);
  if (!res.ok) throw new Error(`Pisava ${res.status}`);
  return readFont(await res.arrayBuffer());
};

function mark(p: Page, x: number, y: number, ok: boolean, k: number) {
  const line = (...points: [number, number][]) => p.path(points.map(([dx, dy]) => [x + dx * k, y + dy * k]), ok ? GOOD : BAD, 1.7 * k);
  if (ok) return line([0, -3.5], [3, -0.5], [9, -8]);
  line([0.5, -7.5], [8, 0]);
  line([8, -7.5], [0.5, 0]);
}

// Največja velikost besedila, pri kateri vsebina še napolni stran in ne sega v nogo.
const SCALES = [1.3, 1.25, 1.2, 1.15, 1.1, 1.05, 1, 0.95, 0.9];

export async function makeReport(report: Report, lang: Lang, items: Dict["check"]["items"]) {
  const fonts = await Promise.all([font(400), font(700)]);
  for (const k of SCALES) {
    const { page, end } = draw(new Page(fonts), report, lang, items, k);
    if (end > FOOT - 26 && k !== SCALES.at(-1)) continue;
    const t = texts[lang];
    return { blob: page.file(`${t.title}: ${report.host}`, siteConfig.name, lang), name: `${t.file}-${report.host.replace(/[^a-z0-9.-]/gi, "")}.pdf` };
  }
  throw new Error("Poročilo ne gre na stran");
}

function draw(p: Page, report: Report, lang: Lang, items: Dict["check"]["items"], k: number) {
  const t = texts[lang];
  const wrong = report.checks.filter((c) => !c.ok);
  const fine = report.checks.filter((c) => c.ok);
  const total = report.checks.length;
  const date = new Date().toLocaleDateString(lang === "en" ? "en-GB" : lang, { day: "numeric", month: "long", year: "numeric" });

  // Glava: naslov strani in krog z oceno.
  p.rect(0, 0, A4.w, TOP, INK);
  p.rect(0, TOP, A4.w, 3, BLUE);
  p.text(t.title, LEFT, 60, 13, BLUE, 1);
  const size = Math.max(11, Math.min(30, (30 * 350) / p.width(report.host, 30, 1)));
  p.text(report.host, LEFT, 97, size, WHITE, 1);
  p.text(date, LEFT, 124, 11, PALE);
  const [cx, cy] = [RIGHT - 50, TOP / 2];
  report.checks.forEach((c, i) => p.arc(cx, cy, 47, (i * 360) / total + 5.5, ((i + 1) * 360) / total - 5.5, c.ok ? GOOD_ON_INK : BAD_ON_INK, 5));
  p.text(`${fine.length}/${total}`, cx, cy + 6, 27, WHITE, 1, 0.5);
  p.text(t.score, cx, cy + 21, 9.5, PALE, 0, 0.5);

  let y = TOP + 22 + 14 * k;
  const indent = LEFT + 20 * k;
  const paragraph = (text: string, x: number, size: number, step: number) => {
    for (const line of p.wrap(text, size * k, RIGHT - x)) {
      p.text(line, x, y, size * k, MUTED);
      y += step * k;
    }
  };
  const heading = (text: string) => {
    p.text(text, LEFT, y, 15 * k, TEXT, 1);
    y += 11 * k;
    p.rect(LEFT, y, WIDTH, 0.7, LINE);
  };
  paragraph(wrong.length ? t.bad : t.good, LEFT, 11, 16);
  y += 17 * k;

  if (wrong.length) {
    heading(t.fix);
    wrong.forEach(({ id, value }, i) => {
      const [name, , , bad] = items[id];
      if (i) p.rect(LEFT, y, WIDTH, 0.7, LINE);
      y += 18 * k;
      mark(p, LEFT, y, false, k);
      p.text(name, indent, y, 11.5 * k, TEXT, 1);
      const found = id === "headers" ? `${bad} ${value}.` : id === "speed" ? `${value} ms. ${bad}` : bad;
      p.text(found, RIGHT, y, 9.5 * k, BAD, 0, 1);
      y += 15.5 * k;
      paragraph(t.how[id], indent, 9.8, 13.5);
      y -= 3 * k;
    });
    y += 26 * k;
  }

  if (fine.length) {
    heading(t.fine);
    y += 3 * k;
    // Ob veliko popravkih so dobre stvari samo naštete, sicer ima vsaka še razlago.
    const short = wrong.length > 4;
    fine.forEach(({ id, value }, i) => {
      const [name, , good] = items[id];
      const right = short && i % 2 === 1;
      if (!right) y += 21 * k;
      const x = right ? LEFT + WIDTH / 2 : LEFT;
      mark(p, x, y, true, k);
      p.text(name, x + 20 * k, y, 11.5 * k, TEXT, short ? 0 : 1);
      if (!short) p.text(id === "speed" ? `${value} ms. ${good}` : good, RIGHT, y, 10 * k, MUTED, 0, 1);
    });
  }

  // Noga: kdo je pregled naredil in kako do njega.
  p.rect(0, FOOT, A4.w, 84, "#f2f5fa");
  p.text(`${t.from} ${siteConfig.name}`, LEFT, FOOT + 34, 12.5, TEXT, 1);
  if (wrong.length) p.text(t.offer, LEFT, FOOT + 53, 10, MUTED);
  const url = siteConfig.url + localHref(lang, "/");
  const contacts = [
    [siteConfig.email, `mailto:${siteConfig.email}`],
    [siteConfig.phone, siteConfig.phoneHref],
    [url.replace(/^https?:\/\//, "").replace(/\/$/, ""), url],
  ];
  contacts.forEach(([label, href], i) => {
    const line = FOOT + 27 + i * 16;
    p.text(label, RIGHT, line, 10, "#1d5cd6", 0, 1);
    const w = p.width(label, 10);
    p.link(RIGHT - w, line - 10, w, 14, href);
  });

  return { page: p, end: y };
}

export async function downloadReport(...args: Parameters<typeof makeReport>) {
  const { blob, name } = await makeReport(...args);
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
