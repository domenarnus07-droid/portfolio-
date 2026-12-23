// © 2026 Domen Arnuš. Vse pravice pridržane.
// Pomožne funkcije za mehke prehode (View Transitions API).
// Brskalnik brez podpore ali z omejenim gibanjem dobi navaden preklop.
type DocVT = Document & {
  startViewTransition?: (cb: () => void | Promise<void>) => { ready: Promise<void>; finished: Promise<void> };
};

export const reducedMotion = () =>
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function withTransition(update: () => void | Promise<void>) {
  const doc = document as DocVT;
  if (!doc.startViewTransition || reducedMotion()) {
    void update();
    return;
  }
  // Prekinjen prehod (npr. hiter drugi klik) zavrne obljubo; to ni napaka.
  doc.startViewTransition(update).finished.catch(() => {});
}

// Zamenjava teme: nova tema se izpiše vrstico za vrstico, kot tipkana koda.
// Oblika je en sam clip-path, zato se vsebina med prehodom ne prerisuje.
const ROW = 34;
const FRAMES = 24;

function typedFrames() {
  const rows = Math.ceil(innerHeight / ROW);
  const start = Array.from({ length: rows }, (_, i) => (i / rows) * 0.55 + Math.random() * 0.12);
  return Array.from({ length: FRAMES + 1 }, (_, f) => {
    const edge = start.flatMap((s, i) => {
      const p = Math.min(1, Math.max(0, (f / FRAMES - s) / 0.33));
      const x = `${((1 - (1 - p) ** 2) * 100).toFixed(1)}%`;
      return [`${x} ${i * ROW}px`, `${x} ${(i + 1) * ROW}px`];
    });
    return `polygon(0 0, ${edge.join(", ")}, 0 ${rows * ROW}px)`;
  });
}

export function typedTransition(update: () => void) {
  const doc = document as DocVT;
  if (!doc.startViewTransition || reducedMotion()) return update();
  const root = document.documentElement;
  root.classList.add("vt-typed");
  const transition = doc.startViewTransition(update);
  transition.ready
    .then(() => root.animate({ clipPath: typedFrames() }, { duration: 850, pseudoElement: "::view-transition-new(root)" }))
    .catch(() => {});
  const end = () => root.classList.remove("vt-typed");
  transition.finished.then(end, end);
}

// Prehod med stranmi počaka, da se nova stran res izriše.
let done: (() => void) | null = null;

export function waitForRoute(): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(finish, 1200);
    function finish() {
      clearTimeout(timer);
      done = null;
      resolve();
    }
    done = finish;
  });
}

export const routeRendered = () => done?.();
