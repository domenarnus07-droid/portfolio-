// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Enkrat pokliče "start", ko je element dovolj viden. Animacije, ki se sprožijo
// same, gredo vse skozi to: ob omejenem gibanju se ne zgodi nič, med drsenjem pa
// počakajo, da se stran ustavi, da drsenja ne motijo.
import { useEffect, useRef, type RefObject } from "react";
import { reducedMotion } from "./viewTransition";

const QUIET = 140; // ms brez drsenja

export function useSeen(ref: RefObject<HTMLElement | null>, start: () => void | (() => void), threshold = 0.5) {
  const latest = useRef(start);
  latest.current = start;
  useEffect(() => {
    if (!ref.current || reducedMotion()) return;
    let stop: void | (() => void);
    let timer: ReturnType<typeof setTimeout>;
    const go = () => {
      done();
      stop = latest.current();
    };
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(go, QUIET);
    };
    const observer = new IntersectionObserver((entries) => {
      if (entries.at(-1)!.isIntersecting) {
        addEventListener("scroll", wait, { passive: true });
        wait();
      } else {
        clearTimeout(timer);
        removeEventListener("scroll", wait);
      }
    }, { threshold });
    const done = () => {
      clearTimeout(timer);
      removeEventListener("scroll", wait);
      observer.disconnect();
    };
    observer.observe(ref.current);
    return () => {
      done();
      stop?.();
    };
  }, [ref, threshold]);
}
