// Številke vrstic ob levem robu strani, kot v urejevalniku. Samo okras:
// višino obreže <main>, bralnik zaslona jih preskoči.
const LINES = Array.from({ length: 400 }, (_, i) => i + 1).join("\n");

export function Gutter() {
  return <div className="gutter" aria-hidden="true">{LINES}</div>;
}
