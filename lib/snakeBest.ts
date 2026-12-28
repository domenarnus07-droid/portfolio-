// © 2026 Domen Arnuš. Vse pravice pridržane.
// Najboljši rezultat pri kači ostane v brskalniku obiskovalca.
const KEY = "dc-snake";

export function snakeBest() {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

// Vrne, ali je rezultat nov rekord.
export function saveSnake(score: number) {
  if (score <= snakeBest()) return false;
  try {
    localStorage.setItem(KEY, String(score));
  } catch {}
  return true;
}
