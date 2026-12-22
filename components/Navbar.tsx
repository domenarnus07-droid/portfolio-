"use client";

// Glava strani: navigacija kot zavihki datotek, jezik, tema in meni na telefonu.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { navLinks } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { TransitionLink } from "./TransitionLink";
import { Close, Menu } from "./icons";

export function Navbar() {
  const { t } = useI18n();
  const home = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const menuButton = useRef<HTMLButtonElement>(null);

  // Označi povezavo do razdelka, ki je na sredini zaslona.
  useEffect(() => {
    if (!home) return setActive("");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setActive(e.target.id);
        else setActive((a) => (a === e.target.id ? "" : a));
      }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    navLinks.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [home]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const links = navLinks.map((l) => {
    const props = {
      "aria-current": active === l.id ? ("true" as const) : undefined,
      className: `nav-link ${active === l.id ? "is-on" : ""}`,
      children: <>{t.nav[l.key].toLowerCase().replace(/ /g, "-")}<span className="nav-ext">.{l.ext}</span></>,
      onClick: () => setOpen(false),
    };
    // Na prvi strani navadno sidro, drugje mehki prehod na prvo stran.
    return (
      <li key={l.id}>
        {home ? <a href={`#${l.id}`} {...props} /> : <TransitionLink href={`/#${l.id}`} {...props} />}
      </li>
    );
  });

  return (
    <header className="site-header">
      <nav className="container-px flex h-16 items-center justify-between gap-8" aria-label={t.nav.main}>
        {home
          ? <a href="#home" aria-label={`Domen Arnuš, ${t.nav.home}`}><Logo /></a>
          : <TransitionLink href="/" aria-label={`Domen Arnuš, ${t.nav.home}`}><Logo /></TransitionLink>}
        <ul className="tabs">{links}</ul>
        <div className="hidden items-center gap-4 lg:flex">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button ref={menuButton} type="button" aria-label={open ? t.nav.close : t.nav.open} aria-expanded={open}
            aria-controls="mobile-menu" onClick={() => setOpen((v) => !v)} className="icon-btn">
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </nav>
      {open && (
        <div id="mobile-menu" className="mobile-menu lg:hidden">
          <ul className="container-px py-2">{links}</ul>
          <div className="container-px pb-4"><LanguageSwitcher /></div>
        </div>
      )}
    </header>
  );
}
