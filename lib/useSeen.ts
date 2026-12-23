// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Enkrat pokliče "start", ko je element dovolj viden. Animacije, ki se sprožijo
// same, gredo vse skozi to: ob omejenem gibanju se ne zgodi nič.
import { useEffect, useRef, type RefObject } from "react";
import { reducedMotion } from "./viewTransition";

export function useSeen(ref: RefObject<HTMLElement | null>, start: () => void | (() => void), threshold = 0.5) {
  const latest = useRef(start);
  latest.current = start;
  useEffect(() => {
    if (!ref.current || reducedMotion()) return;
    let stop: void | (() => void);
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      observer.disconnect();
      stop = latest.current();
    }, { threshold });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      stop?.();
    };
  }, [ref, threshold]);
}
