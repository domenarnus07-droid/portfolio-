"use client";

// Pove, ali naj bo gumb za klepet viden: skrit je na vrhu, pri kontaktu
// in v nogi, da ničesar ne prekriva.
import { useEffect, useState } from "react";

export function useFloatingVisible() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const watched = [
      document.getElementById("home"),
      document.getElementById("contact"),
      document.querySelector("footer"),
    ].filter((el): el is HTMLElement => el !== null);
    if (!watched.length) return;

    const inView = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      setVisible(inView.size === 0);
    });
    watched.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return visible;
}
