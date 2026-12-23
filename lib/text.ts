// © 2026 Domen Arnuš. Vse pravice pridržane.
// "Veščine" → "vescine", da šumniki in velike črke pri iskanju niso pomembni.
export const plain = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
