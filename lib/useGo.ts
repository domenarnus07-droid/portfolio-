"use client";

// Premik na drugo stran z mehkim prehodom ali na razdelek iste strani.
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { waitForRoute, withTransition } from "./viewTransition";

export function useGo() {
  const router = useRouter();
  return useCallback((href: string) => {
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname) {
      // Ista stran: prehoda ni, zato se samo zapeljemo do razdelka.
      document.getElementById(url.hash.slice(1) || "top")?.scrollIntoView();
      history.replaceState(null, "", url);
      return;
    }
    withTransition(() => {
      const ready = waitForRoute();
      router.push(href);
      return ready;
    });
  }, [router]);
}
