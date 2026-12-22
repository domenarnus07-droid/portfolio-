"use client";

// Povezava z mehkim prehodom med stranmi. "morph" da sliki v povezavi ime,
// da se ob kliku poveča v naslovno sliko projekta.
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { waitForRoute, withTransition } from "@/lib/viewTransition";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string; morph?: string };

export function TransitionLink({ href, morph, onClick, ...rest }: Props) {
  const router = useRouter();

  function handle(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const image = morph ? document.getElementById(morph) : null;
    if (image) image.style.setProperty("view-transition-name", "project-cover");
    withTransition(() => {
      const ready = waitForRoute();
      router.push(href);
      return ready;
    });
  }

  return <Link href={href} onClick={handle} {...rest} />;
}
