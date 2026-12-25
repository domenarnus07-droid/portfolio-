// © 2026 Domen Arnuš. Vse pravice pridržane.
// E-pošta, ki jo Domen dobi ob sporočilu iz obrazca. Poštni programi ne poznajo
// sodobnega CSS, zato je postavitev v tabelah, slog pa v vsaki oznaki posebej.
import { glyph } from "./pixels";
import { BRIEF_KEYS, type Brief } from "./brief";
import { calendarFile, callWhen, googleCalendar, type Call } from "./call";
import { dicts } from "./dict";
import { sl } from "./dict/sl";
import { dateLocale, type Lang } from "./langs";
import { siteConfig } from "./siteConfig";

type Attachment = { filename: string; content: string };
type Message = { name: string; email: string; message: string; brief?: Brief; call?: Call; lang?: Lang; files?: Attachment[]; date?: Date };

// Izbire iz obrazca, vedno v slovenščini, tudi če je obiskovalec pisal v drugem jeziku.
const LABELS = { what: "Potrebuje", when: "Rok", site: "Ima stran" };
const choices = (brief: Brief) =>
  BRIEF_KEYS.flatMap((k) => {
    const picked = brief[k];
    return picked ? [{ key: k, label: LABELS[k], value: (sl.contact.brief[k] as Record<string, string[]>)[picked][0] }] : [];
  });

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const SANS = "font-family:'Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;";
const MONO = "font-family:Consolas,'SF Mono',Menlo,'Courier New',monospace;";

const row = (label: string, value: string) => `
              <tr>
                <td class="line muted" style="${MONO}width:92px;padding:13px 0;border-top:1px solid #dce1e9;font-size:13px;line-height:20px;color:#525d70;vertical-align:top;">${label}</td>
                <td class="line text" style="${SANS}padding:13px 0;border-top:1px solid #dce1e9;font-size:15px;line-height:20px;color:#111827;word-break:break-word;">${value}</td>
              </tr>`;

// Logotip iz celic tabele: slik poštni programi pogosto ne pokažejo.
const DOTS = ["#94c1fd", "#6eacfc", "#5b86ff"];
const logo = `<table role="presentation" aria-label="DA" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${glyph("D").map((row, i) => `${row}.${glyph("A")[i]}`).map((dots, y) => `<tr>${[...dots].map((d) => `<td width="4" height="4" style="width:4px;height:4px;padding:0;font-size:0;line-height:0;${d === "#" ? `background:${DOTS[y >> 1]};` : ""}"></td>`).join("")}</tr>`).join("")}</table>`;

export function contactMail({ name, email, message, brief = {}, call, lang = "sl", files = [], date = new Date() }: Message) {
  const who = name.trim().replace(/\s+/g, " ");
  const address = email.trim();
  const body = message.trim();
  const when = new Intl.DateTimeFormat("sl", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Ljubljana" }).format(date);
  const site = siteConfig.url.replace("https://", "");
  const picks = choices(brief);
  const what = picks.find((p) => p.key === "what")?.value.toLowerCase();
  // Predlagan klic: vabilo za Domnov koledar in odgovor, ki termin potrdi v jeziku stranke.
  const event = call && { call, title: `Klic: ${who}`, details: `${call.phone}\n${address}\n\n${body}` };
  const confirm = call && dicts[lang].contact.call.confirm.replace("{when}", callWhen(call, dateLocale(lang))).replace("{phone}", call.phone);
  const attachments = [...files, ...(event ? [{ filename: "klic.ics", content: Buffer.from(calendarFile(event)).toString("base64") }] : [])];
  const extra = [
    ...(call ? [["Klic", callWhen(call, "sl-SI")], ["Telefon", call.phone]] : []),
    ...(files.length ? [["Priponke", files.map((f) => f.filename).join(", ")]] : []),
  ];
  const subject = what ? `Povpraševanje: ${who}, ${what}` : `Novo sporočilo: ${who}`;
  const mailto = `mailto:${encodeURIComponent(address).replace("%40", "@")}`;
  const reply = `${mailto}?subject=${encodeURIComponent(call ? dicts[lang].contact.call.title : "Odgovor na tvoje sporočilo")}${confirm ? `&body=${encodeURIComponent(confirm)}` : ""}`;

  const html = `<!DOCTYPE html>
<html lang="sl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escape(subject)}</title>
<style>
  @media (max-width: 480px) { .pad { padding-left: 22px !important; padding-right: 22px !important; } .outer { padding: 0 !important; } .card { border-radius: 0 !important; } }
  @media (prefers-color-scheme: dark) {
    .page { background: #0b0e16 !important; }
    .card { background: #121723 !important; border-color: #242b3c !important; }
    .text { color: #e6eaf2 !important; }
    .muted { color: #98a2b6 !important; }
    .line { border-color: #242b3c !important; }
    .quote { background: #0e121c !important; }
    .a { color: #6eacfc !important; }
  }
</style>
</head>
<body class="page" style="margin:0;padding:0;background:#eef1f6;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escape(body.slice(0, 120))}</div>
<table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f6;">
  <tr>
    <td class="outer" align="center" style="padding:32px 16px;">
      <table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #dce1e9;border-radius:12px;border-collapse:separate;overflow:hidden;">
        <tr>
          <td class="pad" style="background:#0b0e16;padding:20px 36px;">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding-right:14px;border-right:1px solid #4a5570;">${logo}</td>
                <td style="${SANS}font-size:14px;line-height:28px;font-weight:600;color:#e6eaf2;padding-left:14px;">${escape(siteConfig.name)}</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td style="background:#1d5cd6;height:3px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr>
          <td class="pad" style="padding:34px 36px 0;">
            <h1 class="text" style="${SANS}margin:0;font-size:26px;line-height:33px;font-weight:700;letter-spacing:-0.4px;color:#111827;word-break:break-word;">${escape(who)} ti piše</h1>
            <p class="muted" style="${SANS}margin:8px 0 0;font-size:15px;line-height:22px;color:#525d70;">Novo sporočilo iz obrazca na tvoji strani.</p>
          </td>
        </tr>
        <tr>
          <td class="pad" style="padding:24px 36px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td class="quote text" style="${SANS}background:#f6f7fa;border-left:3px solid #1d5cd6;padding:20px 22px;font-size:16px;line-height:26px;color:#111827;word-break:break-word;">${escape(body).replace(/\r?\n/g, "<br>")}</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="pad" style="padding:26px 36px 0;">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#1d5cd6;border-radius:6px;">
                  <a href="${escape(reply)}" style="${SANS}display:inline-block;padding:13px 26px;font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none;">${call ? "Potrdi termin" : "Odgovori"}</a>
                </td>${event ? `
                <td style="padding-left:22px;">
                  <a class="a" href="${escape(googleCalendar(event))}" style="${SANS}font-size:15px;line-height:20px;font-weight:600;color:#1d5cd6;text-decoration:none;">Dodaj v koledar</a>
                </td>` : ""}
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="pad" style="padding:30px 36px 14px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${extra.map(([label, value]) => row(label, escape(value))).join("")}${picks.map((p) => row(p.label, p.value)).join("")}${row("Ime", escape(who))}${row("E-pošta", `<a class="a" href="${escape(mailto)}" style="color:#1d5cd6;text-decoration:none;">${escape(address)}</a>`)}${row("Poslano", escape(when))}
            </table>
          </td>
        </tr>
        <tr>
          <td class="pad line muted" style="${SANS}padding:16px 36px 20px;border-top:1px solid #dce1e9;font-size:13px;line-height:20px;color:#525d70;">
            Poslano z <a class="a" href="${siteConfig.url}" style="color:#1d5cd6;text-decoration:none;">${site}</a>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;

  const text = `${who} ti piše\n\n${body}\n\n${extra.map(([label, value]) => `${label}: ${value}\n`).join("")}${picks.map((p) => `${p.label}: ${p.value}\n`).join("")}Ime: ${who}\nE-pošta: ${address}\nPoslano: ${when}\n\nObrazec na ${site}`;
  return { subject, html, text, ...(attachments.length && { attachments }) };
}
