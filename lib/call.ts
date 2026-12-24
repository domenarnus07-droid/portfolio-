// © 2026 Domen Arnuš. Vse pravice pridržane.
// Termin za klic: kdaj je mogoč, preverjanje na strežniku in vabilo za koledar (.ics).
// Dni in ure so po slovenskem času, tudi če je obiskovalec drugje.
export const HOURS = ["16:00", "17:00", "18:00", "19:00"]; // ob delavnikih
export const DAYS = 6; // koliko dni je na izbiro, prvi je jutri
export const MINUTES = 20;
export type Call = { day: string; time: string; phone: string }; // day: 2026-12-28

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
// Dela prosti dnevi v Sloveniji, mesec-dan.
const FREE = ["01-01", "01-02", "02-08", "04-27", "05-01", "05-02", "06-25", "08-15", "10-31", "11-01", "12-25", "12-26"];

function easterMonday(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7;
  const f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114;
  return Date.UTC(year, Math.floor(f / 31) - 1, (f % 31) + 2);
}

// Zamik od UTC v urah: poletni čas velja od zadnje nedelje v marcu do zadnje v oktobru, ob 1. uri UTC.
function offset(utc: number) {
  const year = new Date(utc).getUTCFullYear();
  const lastSunday = (month: number) => {
    const end = new Date(Date.UTC(year, month + 1, 0, 1));
    return end.getTime() - end.getUTCDay() * DAY;
  };
  return utc >= lastSunday(2) && utc < lastSunday(9) ? 2 : 1;
}

export const startOf = ({ day, time }: Pick<Call, "day" | "time">) => {
  const local = Date.parse(`${day}T${time}:00Z`);
  return new Date(local - offset(local - HOUR) * HOUR);
};

export function freeDays(now = Date.now(), count = DAYS) {
  const days: string[] = [];
  for (let at = now + offset(now) * HOUR + DAY; days.length < count; at += DAY) {
    const date = new Date(at);
    const day = date.toISOString().slice(0, 10);
    const weekend = date.getUTCDay() % 6 === 0;
    if (!weekend && !FREE.includes(day.slice(5)) && day !== new Date(easterMonday(date.getUTCFullYear())).toISOString().slice(0, 10)) days.push(day);
  }
  return days;
}

export const isPhone = (s: string) => /^\+?\d{6,15}$/.test(s.replace(/[\s()/.-]/g, ""));

// Strežnik ne zaupa brskalniku. Dan je lahko tudi današnji, če je bila stran odprta čez polnoč.
export function readCall(value: unknown, now = Date.now()): Call | null {
  const { day, time, phone } = (value ?? {}) as Record<string, unknown>;
  if (typeof day !== "string" || typeof time !== "string" || typeof phone !== "string") return null;
  const days = [...freeDays(now - DAY), ...freeDays(now)];
  if (!days.includes(day) || !HOURS.includes(time) || phone.length > 30 || !isPhone(phone)) return null;
  return startOf({ day, time }).getTime() > now ? { day, time, phone: phone.trim() } : null;
}

export const callWhen = (call: Call, locale: string, weekday: "long" | "short" = "long") =>
  `${new Date(`${call.day}T12:00:00Z`).toLocaleDateString(locale, { weekday, day: "numeric", month: "long", timeZone: "UTC" })}, ${call.time}`;

type Event = { call: Call; title: string; details: string };
const stamp = (d: Date) => `${d.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
const span = (call: Call) => {
  const start = startOf(call);
  return [stamp(start), stamp(new Date(start.getTime() + MINUTES * 60_000))];
};

export function calendarFile({ call, title, details }: Event) {
  const clean = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  const [start, end] = span(call);
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Domen Arnus//Portfolio//SL", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:${start}-${Math.random().toString(36).slice(2, 12)}@portfolio`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${start}`, `DTEND:${end}`,
    `SUMMARY:${clean(title)}`, `DESCRIPTION:${clean(details)}`, "STATUS:TENTATIVE",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${clean(title)}`, "TRIGGER:-PT15M", "END:VALARM", "END:VEVENT", "END:VCALENDAR",
  ];
  // Vrstica ima po standardu največ 75 bajtov; 36 znakov je vedno manj.
  const fold = (s: string) => (s.length > 70 ? [...s].reduce((o, c, i) => o + (i && i % 36 === 0 ? "\r\n " : "") + c, "") : s);
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

export function googleCalendar({ call, title, details }: Event) {
  const query = new URLSearchParams({ action: "TEMPLATE", text: title, details, dates: span(call).join("/") });
  return `https://calendar.google.com/calendar/render?${query}`;
}
