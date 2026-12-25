// © 2026 Domen Arnuš. Vse pravice pridržane.
// Pove, ko se element približa zaslonu. Do takrat stran ne nalaga slik in ne riše
// predogledov, ki jih obiskovalec morda nikoli ne bo videl.
import { useEffect, useState, type RefObject } from "react";

const waiting = new Map<Element, () => void>();
let observer: IntersectionObserver | null = null;

function watch(margin: string) {
  observer?.disconnect();
  observer = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    observer!.unobserve(e.target);
    waiting.get(e.target)?.();
    waiting.delete(e.target);
  }), { rootMargin: margin });
  waiting.forEach((_, el) => observer!.observe(el));
}

// Element mora imeti svoj prostor na strani, sicer ga opazovalec ne zazna.
// Dokler obiskovalec ne začne drseti, šteje samo zaslon, potem pa pogleda še naprej.
export function whenNear(el: Element, run: () => void) {
  waiting.set(el, run);
  if (observer) observer.observe(el);
  else {
    watch("0px");
    addEventListener("scroll", () => watch("800px 200px"), { once: true, passive: true });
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
