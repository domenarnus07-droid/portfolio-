// Pomožne funkcije za mehke prehode (View Transitions API).
// Brskalnik brez podpore ali z omejenim gibanjem dobi navaden preklop.
type DocVT = Document & {
  startViewTransition?: (cb: () => void | Promise<void>) => { finished: Promise<void> };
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
