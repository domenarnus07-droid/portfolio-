// © 2026 Domen Arnuš. Vse pravice pridržane.
// Praznični dnevi po uri obiskovalca. Kliči samo v brskalniku, ker je stran statična.

// Sneženje kode: od 1. decembra do 6. januarja.
export const isHoliday = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);

// Leto, ki se 31. decembra začenja oziroma se je 1. januarja začelo. Ostale dni nič.
export function newYear(d = new Date()): number | null {
  if (d.getMonth() === 11 && d.getDate() === 31) return d.getFullYear() + 1;
  if (d.getMonth() === 0 && d.getDate() === 1) return d.getFullYear();
  return null;
}
