// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Povezava z mehkim prehodom med stranmi. "morph" da sliki v povezavi ime,
// da se ob kliku poveča v naslovno sliko projekta. Stran se pripravi vnaprej,
// ko gre miška na povezavo ali se je dotakne prst.
import { pageSizes } from "@/lib/imageWidths";
import { useRouter } from "next/navigation";
import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { useI18n } from "@/lib/i18n";
import { localHref } from "@/lib/langs";
import { useGo } from "@/lib/useGo";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; morph?: string };

export function TransitionLink({ href: path, morph, onClick, ...rest }: Props) {
  const href = localHref(useI18n().lang, path);
  const go = useGo();
  const router = useRouter();
  const prepare = () => {
    if (new URL(href, location.href).pathname === location.pathname) return;
    router.prefetch(href);
    // Velika različica slike, da je na novi strani že pripravljena.
    const source = morph && document.getElementById(morph)?.querySelector("img");
    if (source) Object.assign(new Image(), { sizes: pageSizes, srcset: source.srcset });
  };

  function handle(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const image = morph ? document.getElementById(morph) : null;
    if (image) {
      // Ime sme imeti samo en element: na strani projekta ga prevzame naslednji.
      document.querySelectorAll<HTMLElement>("[data-cover]").forEach((el) => el.style.setProperty("view-transition-name", "none"));
      image.style.setProperty("view-transition-name", "project-cover");
    }
    go(href);
  }

  return <a href={href} draggable={false} onClick={handle} onPointerEnter={prepare} onFocus={prepare} {...rest} />;
}
