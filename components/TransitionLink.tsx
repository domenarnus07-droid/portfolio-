// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Povezava z mehkim prehodom med stranmi. "morph" da sliki v povezavi ime,
// da se ob kliku poveča v naslovno sliko projekta. Stran se pripravi vnaprej,
// ko gre miška na povezavo ali se je dotakne prst.
import { useRouter } from "next/navigation";
import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { useGo } from "@/lib/useGo";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; morph?: string };

export function TransitionLink({ href, morph, onClick, ...rest }: Props) {
  const go = useGo();
  const router = useRouter();
  const prepare = () => {
    if (new URL(href, location.href).pathname !== location.pathname) router.prefetch(href);
  };

  function handle(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const image = morph ? document.getElementById(morph) : null;
    if (image) image.style.setProperty("view-transition-name", "project-cover");
    go(href);
  }

  return <a href={href} onClick={handle} onPointerEnter={prepare} onFocus={prepare} {...rest} />;
}
