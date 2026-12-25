// © 2026 Domen Arnuš. Vse pravice pridržane.
// Pove, ko se element približa zaslonu. Do takrat stran ne nalaga slik in ne riše
// predogledov, ki jih obiskovalec morda nikoli ne bo videl.
import { useEffect, useState, type RefObject } from "react";

const waiting = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | null = null;

// Element mora imeti svoj prostor na strani, sicer ga opazovalec ne zazna.
export function whenNear(el: Element, run: () => void) {
  observer ??= new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    observer!.unobserve(e.target);
    waiting.get(e.target)?.();
    waiting.delete(e.target);
  }), { rootMargin: "500px 200px" });
  waiting.set(el, run);
  observer.observe(el);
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
