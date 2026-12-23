// © 2026 Domen Arnuš. Vse pravice pridržane.
// Pokliče "change", ko se res zamenja tema ali barva strani. Drugi razredi na <html>
// (gradnja strani, nalaganje) risb na platnu ne zadevajo.
export function onTheme(change: () => void) {
  const root = document.documentElement;
  const look = () => `${root.classList.contains("dark")} ${root.dataset.accent ?? ""}`;
  let last = look();
  const observer = new MutationObserver(() => {
    if (last === (last = look())) return;
    change();
  });
  observer.observe(root, { attributeFilter: ["class", "data-accent"] });
  return () => observer.disconnect();
}
