// © 2026 Domen Arnuš. Vse pravice pridržane.
// Vizitka za tisk (85 x 55 mm s 3 mm dodatka za obrez) in podpis za e-pošto:
// "node scripts/card.js https://moja-domena.si izhodna/mapa". Potrebuje Playwright, ki ni med paketi strani.
const { mkdirSync, readFileSync, writeFileSync } = require("fs");
const { join } = require("path");
const qrcode = require("qrcode-generator");
const { chromium } = require("playwright");

const [url = "https://domen-developer.vercel.app", out = "vizitka"] = process.argv.slice(2);
const NAME = "Domen Arnuš", ROLE = "Spletne strani in aplikacije";
const PHONE = "031 859 165", TEL = "+38631859165", EMAIL = "domen.arnus07@gmail.com";
const host = new URL(url).host.replace(/^www\./, "");

const INK = "#0b0e16", BLUES = ["#8ebefd", "#6eacfc", "#5e8dfd"];
const LOGO = ["####...###.", "#...#.#...#", "#...#.#...#", "#...#.#####", "#...#.#...#", "####..#...#"]; // kot lib/banner.ts
const [W, H, CELL] = [91, 61, 3.8];

// Spredaj je polje pik čez celo vizitko, logotip so tiste, ki svetijo.
function front() {
  const [left, top] = [(W - 11 * CELL) / 2, (H - 6 * CELL) / 2];
  const [cols, rows] = [Math.ceil(left / CELL), Math.ceil(top / CELL)];
  let dots = "";
  for (let y = -rows; y < 6 + rows; y++) {
    for (let x = -cols; x < 11 + cols; x++) {
      const on = LOGO[y]?.[x] === "#";
      dots += `<rect x="${(left + x * CELL + 0.2).toFixed(3)}" y="${(top + y * CELL + 0.2).toFixed(3)}" width="${CELL - 0.4}" height="${CELL - 0.4}" rx=".35" fill="${on ? BLUES[y >> 1] : "#121724"}"/>`;
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}">${dots}</svg>`;
}

function code() {
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  let path = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`;
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${path}" fill="${INK}"/></svg>`;
}

const font = readFileSync(join(__dirname, "..", "app", "fonts", "sans.woff2")).toString("base64");
const card = `<!doctype html><meta charset="utf-8"><title>${NAME}, vizitka</title><style>
@font-face { font-family: Card; src: url(data:font/woff2;base64,${font}); font-weight: 400 700; }
@page { size: ${W}mm ${H}mm; margin: 0; }
* { box-sizing: border-box; margin: 0; }
body { font-family: Card; color: ${INK}; -webkit-print-color-adjust: exact; }
section { width: ${W}mm; height: ${H}mm; overflow: hidden; break-after: page; }
section:last-child { break-after: auto; }
.front { background: ${INK}; }
.front svg { display: block; width: 100%; height: 100%; }
.back { display: grid; grid-template-columns: 1fr 20mm; align-items: end; padding: 10mm; background: #fff; }
.back > div { display: flex; flex-direction: column; justify-content: space-between; height: 100%; }
h1 { font-size: 15pt; font-weight: 600; letter-spacing: -.02em; line-height: 1.1; }
.role { margin-top: 1.2mm; font-size: 7.5pt; color: #525d70; }
.rows { font-size: 7.5pt; font-weight: 500; line-height: 1.65; }
.qr { width: 20mm; height: 20mm; }
</style><section class="front">${front()}</section><section class="back"><div><div><h1>${NAME}</h1><p class="role">${ROLE}</p></div><div class="rows"><p>${PHONE}</p><p>${EMAIL}</p><p>${host}</p></div></div>${code()}</section>`;

const F = "font-family:Arial,Helvetica,sans-serif;";
const link = (href, text, color) => `<a href="${href}" style="color:${color};text-decoration:none;">${text}</a>`;
const signature = `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${F}"><tr>
<td style="padding:0 16px 0 0;vertical-align:middle;"><a href="${url}"><img src="${url}/apple-icon.png" width="64" height="64" alt="Domen Arnuš" style="display:block;border:0;border-radius:12px;"></a></td>
<td style="padding:0 0 0 16px;border-left:2px solid #1d5cd6;vertical-align:middle;">
<div style="${F}font-size:16px;line-height:21px;font-weight:bold;color:#111827;">${NAME}</div>
<div style="${F}font-size:13px;line-height:19px;color:#525d70;">${ROLE}</div>
<div style="${F}font-size:13px;line-height:19px;padding-top:5px;">${link(`tel:${TEL}`, PHONE, "#111827")} &nbsp;&nbsp; ${link(url, host, "#1d5cd6")}</div>
</td></tr></table>`;

const page = `<!doctype html><html lang="sl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Podpis za e-pošto</title><style>
body { max-width: 40rem; margin: 0 auto; padding: 3rem 1.25rem; font: 16px/1.6 system-ui, sans-serif; color: #111827; background: #f6f7fa; }
h1 { margin: 0 0 1.5rem; font-size: 1.75rem; letter-spacing: -.02em; }
#podpis { padding: 2rem 1.5rem; border: 1px solid #dce1e9; border-radius: 8px; background: #fff; overflow-x: auto; }
button { margin: 1.25rem 0; padding: .75rem 1.5rem; border: 0; border-radius: 6px; background: #1d5cd6; color: #fff; font: 600 1rem system-ui, sans-serif; cursor: pointer; }
li { margin: .35rem 0; }
</style><h1>Podpis za e-pošto</h1><div id="podpis">${signature}</div>
<button type="button">Kopiraj podpis</button>
<ol><li>Klikni Kopiraj podpis.</li><li>V Gmailu odpri Nastavitve, Prikaži vse nastavitve in poišči Podpis.</li><li>Klikni Ustvari novo, prilepi s Ctrl+V in spodaj izberi podpis za nova sporočila.</li><li>Čisto na dnu klikni Shrani spremembe.</li></ol>
<script>
document.querySelector("button").onclick = (e) => {
  const range = document.createRange();
  range.selectNodeContents(document.getElementById("podpis"));
  const picked = getSelection();
  picked.removeAllRanges();
  picked.addRange(range);
  e.target.textContent = document.execCommand("copy") ? "Kopirano" : "Označeno, pritisni Ctrl+C";
  if (e.target.textContent === "Kopirano") picked.removeAllRanges();
};
</script></html>`;

async function main() {
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "podpis.html"), page);
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 344, height: 461 }, deviceScaleFactor: 4 });
  await tab.setContent(card);
  await tab.evaluate(() => document.fonts.ready);
  await tab.pdf({ path: join(out, "vizitka-tisk.pdf"), preferCSSPageSize: true, printBackground: true });
  await browser.close();
  console.log(`${out}: vizitka-tisk.pdf, podpis.html (podpis ${signature.length} znakov)`);
}
main();
