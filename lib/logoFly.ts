// © 2026 Domen Arnuš. Vse pravice pridržane.
// Ob prehodu na drugo stran se pike logotipa razletijo in na novi strani spet sestavijo.
// Med razletom se nova stran že pripravlja. Gibanje je v globals.css (.logo-out, .logo-in).
import { reducedMotion } from "./viewTransition";

const OUT = 120, IN = 900;
let timer: ReturnType<typeof setTimeout> | undefined;

function show(state: "" | "logo-out" | "logo-in") {
  const { classList } = document.documentElement;
  classList.remove("logo-out", "logo-in");
  if (state) classList.add(state);
}

export function scatterLogo(then: () => void) {
  clearTimeout(timer);
  if (reducedMotion()) return then();
  show("logo-out");
  timer = setTimeout(leave, OUT);
  // Kdor med razletom pritisne nazaj, ostane tam, kamor se je vrnil.
  addEventListener("popstate", gatherLogo, { once: true });
  function leave() {
    removeEventListener("popstate", gatherLogo);
    then();
  }
}

export function gatherLogo() {
  if (reducedMotion()) return;
  clearTimeout(timer);
  show("logo-in");
  timer = setTimeout(show, IN, "");
}
