// © 2026 Domen Arnuš. Vse pravice pridržane.
// Ob menjavi jezika se vidni naslovi sestavijo iz premešanih črk. Meša se samo znotraj
// besede, zato je vrstica ves čas enako široka in se nič ne premakne.
import { reducedMotion } from "./viewTransition";

const TIME = 520;
const STEP = 45;
let stop = () => {};

function mix(word: string, fixed: number) {
  const chars = [...word];
  for (let i = chars.length - 1; i > fixed; i--) {
    const j = fixed + Math.floor(Math.random() * (i - fixed + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

// Prvih "done" znakov je že na svojem mestu.
function mixed(text: string, done: number) {
  let from = 0;
  return text.split(/(\s+)/).map((part) => {
    const out = part.trim() ? mix(part, Math.min(part.length, Math.max(0, done - from))) : part;
    from += part.length;
    return out;
  }).join("");
}

export function scrambleHeadings() {
  stop();
  if (reducedMotion()) return;
  const nodes: { node: Text; text: string; last: string }[] = [];
  document.querySelectorAll("h1, h2, h3, .tree a span").forEach((el) => {
    const { top, bottom, width } = el.getBoundingClientRect();
    if (!width || bottom < 0 || top > innerHeight) return;
    el.childNodes.forEach((n) => {
      if (n instanceof Text && n.data.trim().length > 2) nodes.push({ node: n, text: n.data, last: n.data });
    });
  });
  // Če je besedilo medtem zamenjal React, velja njegovo.
  const write = (x: (typeof nodes)[number], text: string) => {
    if (x.node.data === x.last) x.node.data = x.last = text;
  };
  const start = performance.now();
  const step = () => {
    const p = (performance.now() - start) / TIME;
    if (p >= 1) return stop();
    nodes.forEach((x) => write(x, mixed(x.text, Math.floor(p * x.text.length))));
  };
  const timer = setInterval(step, STEP);
  stop = () => {
    clearInterval(timer);
    nodes.forEach((x) => write(x, x.text));
    stop = () => {};
  };
  step();
}
