// © 2026 Domen Arnuš. Vse pravice pridržane.
// Podatki za "Dirka nalaganja". Čas je teža strani, deljena s hitrostjo povezave.
// Moja stran: vse, kar brskalnik prenese ob prvem obisku brez drsenja, izmerjeno 25. 12. 2026
// (računalnik 423 kB, telefon 370 kB; upošteva se večja). Ob večji spremembi strani jo je treba izmeriti znova.
// Povprečna: srednja vrednost prvih strani po HTTP Archive, julij 2025.
export const MINE = 423;
export const AVERAGE = { desktop: 2862, phone: 2559 };
export const SOURCE = "https://almanac.httparchive.org/en/2025/page-weight";
export const SPEEDS = { weak: 3, mobile: 10, home: 50 } as const; // Mb/s
export type Speed = keyof typeof SPEEDS;

export const seconds = (kB: number, speed: Speed) => (kB * 8) / 1000 / SPEEDS[speed];
