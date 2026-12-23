// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Navigacija kot drevo datotek: razdelki prve strani in strani projektov.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { projects } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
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

export function FileTree({ onPick }: { onPick?: () => void }) {
  const { t } = useI18n();
  const path = usePathname();
  const active = useActiveSection(path === "/");

  return (
    <nav aria-label={t.nav.main} className="tree">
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
