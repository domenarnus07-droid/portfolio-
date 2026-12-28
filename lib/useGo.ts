// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Premik na drugo stran z mehkim prehodom ali na razdelek iste strani.
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "./i18n";
import { localHref } from "./langs";
import { gatherLogo, scatterLogo } from "./logoFly";
import { waitForRoute, withTransition } from "./viewTransition";

export const JUMP = "git-jump"; // posluša ga components/GitLine.tsx

export function useGo() {
  const router = useRouter();
  const { lang } = useI18n();
  return useCallback((path: string) => {
    const href = localHref(lang, path);
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname) {
      // Ista stran: prehoda ni, zato se samo zapeljemo do razdelka.
      const id = url.hash.slice(1);
      dispatchEvent(new CustomEvent(JUMP, { detail: id || "home" }));
      document.getElementById(id || "top")?.scrollIntoView();
      history.replaceState(null, "", url);
      return;
    }
    router.prefetch(href);
    scatterLogo(() => withTransition(() => {
      const ready = waitForRoute();
      router.push(href);
      return ready.then(gatherLogo);
    }));
  }, [router, lang]);
}
