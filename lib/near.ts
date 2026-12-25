// © 2026 Domen Arnuš. Vse pravice pridržane.
// Slike in predogledi pod vrhom ne upočasnijo odpiranja: pripravijo se takoj po njem, eden
// za drugim, ko ima brskalnik čas. Med drsenjem zato ni več kaj nalagati in risati.
// Kdor začne drseti prej, dobi najprej tisto, kar je blizu zaslona.
import { useEffect, useState, type RefObject } from "react";

const waiting = new Map<Element, () => void>();
const queue: (() => void)[] = [];
let observer: IntersectionObserver | null = null;

// Ena stvar na sličico, da drsenje ostane gladko.
function next() {
  queue[0]();
  queue.shift();
  if (queue.length) requestAnimationFrame(next);
}

function watch(margin: string) {
  observer?.disconnect();
  observer = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    observer!.unobserve(e.target);
    const run = waiting.get(e.target);
    waiting.delete(e.target);
    if (run && queue.push(run) === 1) requestAnimationFrame(next);
  }), { rootMargin: margin });
  waiting.forEach((_, el) => observer!.observe(el));
}

// Kar še ni pripravljeno, med drsenjem počaka: priprava predogleda lahko vzame več kot eno sličico.
const QUIET = 200; // ms brez drsenja
let scrolled = -QUIET;

const idle = (run: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(run) : setTimeout(run, 60));

function prepareAll() {
  // Kdor varčuje s podatki, prenese samo tisto, do česar pride.
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  const rest = scrolled + QUIET - performance.now();
  if (rest > 0) return void setTimeout(prepareAll, rest);
  const [first] = waiting;
  if (!first) return;
  const [el, run] = first;
  waiting.delete(el);
  observer?.unobserve(el);
  run();
  idle(prepareAll);
}

// Element mora imeti svoj prostor na strani, sicer ga opazovalec ne zazna.
export function whenNear(el: Element, run: () => void) {
  waiting.set(el, run);
  if (observer) observer.observe(el);
  else {
    watch("0px");
    const later = () => setTimeout(prepareAll, 800);
    if (document.readyState === "complete") later();
    else addEventListener("load", later, { once: true });
    addEventListener("scroll", () => watch("1200px 200px"), { once: true, passive: true });
    addEventListener("scroll", () => { scrolled = performance.now(); }, { passive: true });
  }
  return () => {
    observer!.unobserve(el);
    waiting.delete(el);
  };
}

export function useNear(ref: RefObject<Element | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => (ref.current ? whenNear(ref.current, () => setNear(true)) : undefined), [ref]);
  return near;
}
