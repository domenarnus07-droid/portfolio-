// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Navigacija kot drevo datotek: razdelki prve strani in strani projektov.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { projects } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { splitLang } from "@/lib/langs";
import { navLinks } from "@/lib/siteConfig";
import { TransitionLink } from "./TransitionLink";
import { File, Folder } from "./icons";

// Razdelek, ki je na sredini zaslona.
function useActiveSection(home: boolean) {
  const [active, setActive] = useState("");
  useEffect(() => {
    if (!home) return setActive("");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        // Ostali projekti so svoj razdelek, v drevesu pa spadajo v isto mapo.
        const id = e.target.id.replace("more-", "");
        if (e.isIntersecting) setActive(id);
        else setActive((a) => (a === id ? "" : a));
      }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["more-projects", ...navLinks.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [home]);
  return active;
}

// Oznaka drsi k izbrani vrstici. Med razdelkoma počaka, kjer je.
function useMark(home: boolean, current: string) {
  const nav = useRef<HTMLElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!nav.current || !mark.current) return;
    const { style } = mark.current;
    const place = () => {
      const row = nav.current?.querySelector<HTMLElement>("a[aria-current]");
      if (row) {
        style.transform = `translateY(${row.offsetTop}px)`;
        style.height = `${row.offsetHeight}px`;
      }
      if (row || !home) style.opacity = row ? "1" : "0";
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(nav.current);
    return () => observer.disconnect();
  }, [home, current]);
  return { nav, mark };
}

export function FileTree({ onPick }: { onPick?: () => void }) {
  const { t } = useI18n();
  const { path } = splitLang(usePathname());
  const active = useActiveSection(path === "/");
  const { nav, mark } = useMark(path === "/", active || path);

  return (
    <nav ref={nav} aria-label={t.nav.main} className="tree">
      <span ref={mark} className="tree-mark" />
      <ul>
        {navLinks.map((l) => (
          <li key={l.id}>
            <TransitionLink href={l.id === "home" ? "/" : `/#${l.id}`} onClick={onPick} aria-current={active === l.id || undefined}>
              {l.id === "projects" ? <Folder /> : <File />}
              <span>{t.nav[l.key].toLowerCase().replace(/ /g, "-")}{l.ext}</span>
            </TransitionLink>
            {l.id === "projects" && (
              <ul>
                {projects.map((p) => (
                  <li key={p.id}>
                    <TransitionLink href={`/projekti/${p.id}`} onClick={onPick} aria-current={path === `/projekti/${p.id}` ? "page" : undefined}>
                      <File /><span>{p.id}</span>
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
