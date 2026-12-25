// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Skupni učinki strani: javi, da je nova stran izrisana (za mehki prehod),
// in razkrije razdelke, ko pridejo v vidno polje. En opazovalec za vse.
import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/lib/siteConfig";
import { routeRendered } from "@/lib/viewTransition";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Prehod na stran v drugem jeziku zamenja celoten <html>, zato temo in barvo prenesemo.
let kept: { className: string; accent?: string } | null = null;

export function PageEffects() {
  const path = usePathname();

  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    if (kept) {
      root.className = kept.className;
      if (kept.accent) root.dataset.accent = kept.accent;
    }
    return () => {
      kept = { className: root.className, accent: root.dataset.accent };
    };
  }, []);

  useIsoLayoutEffect(() => {
    routeRendered();
  }, [path]);

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-reveal]:not(.in)");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          observer.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [path]);

  // Pozdrav za tiste, ki odprejo razvijalska orodja.
  useEffect(() => {
    console.log(`${siteConfig.name}: ${siteConfig.repo}`);
  }, []);

  // Stran za čas brez povezave (app/sw.js) se shrani, ko je odpiranje že zdavnaj mimo.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !navigator.serviceWorker) return;
    const timer = setTimeout(() => void navigator.serviceWorker.register("/sw.js").catch(() => {}), 6000);
    return () => clearTimeout(timer);
  }, []);

  return null;
}
