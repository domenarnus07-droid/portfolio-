// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Vrh strani: predstavitev s kodo (HeroCode) + računalnik in telefon, na katerih se menjajo
// pravi projekti. Menjava se ustavi, ko je miška na njej, ko vrh ni viden,
// ko obiskovalec sam izbere projekt ali ima vklopljeno omejeno gibanje.
import { useEffect, useRef, useState } from "react";
import { projects } from "@/data/projects";
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { Img } from "./Img";
import { AfterLoad } from "./AfterLoad";
import { HeroCode } from "./HeroCode";
import { build } from "@/lib/build";
import { useTilt } from "@/lib/useTilt";
import { reducedMotion } from "@/lib/viewTransition";

const STEP = 5000;

export function Hero() {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const devices = useRef<HTMLDivElement>(null);
  useTilt(ref, devices);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  // Slike ostalih projektov se naložijo sproti, vsaka tik preden pride na vrsto.
  const [loaded, setLoaded] = useState([0]);
  const load = (i: number) => setLoaded((all) => (all.includes(i) ? all : [...all, i]));

  useEffect(() => {
    setAuto(!reducedMotion());
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
    };
  }, []);

  const running = auto && visible && !paused;
  useEffect(() => {
    if (!running) return;
    const next = (active + 1) % projects.length;
    const early = setTimeout(load, STEP - 1500, next);
    const timer = setTimeout(setActive, STEP, next);
    return () => {
      clearTimeout(early);
      clearTimeout(timer);
    };
  }, [running, active]);

  function choose(i: number) {
    setAuto(false);
    load(i);
    setActive(i);
  }

  const current = projects[active];
  const shown = projects.filter((_, i) => loaded.includes(i));

  return (
    <section id="home" ref={ref} className="hero">
      <AfterLoad part="snow" />
      <AfterLoad part="pen" />
      <div className="hero-text">
        <p {...build(1)} className="flex w-fit items-center gap-2 text-sm text-muted">
          <span className="h-2 w-2 rounded-full bg-ok" />
          {t.hero.badge}
        </p>
        <h1 {...build(2, "h1")} className="mt-4 w-fit text-h1 font-semibold">
          {t.hero.greeting} <span className="block whitespace-nowrap">{siteConfig.name}</span>
        </h1>
        <p {...build(4, "p")} className="mt-5 w-fit max-w-lg text-lg text-muted">{t.hero.role}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a {...build(5)} href="#projects" className="btn btn-primary">{t.hero.ctaProjects}</a>
          <a {...build(6)} href="#contact" className="btn btn-ghost">{t.hero.ctaContact}</a>
        </div>
        <HeroCode active={active} running={running} onPick={choose} />
      </div>

      <div className="hero-screen" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
        <AfterLoad part="code" />
        <div className="devices-fit">
          <div ref={devices} className="devices" role="img" aria-label={`${current.title}, ${t.hero.onScreen}`}>
            <div {...build(9, "Laptop")} className="device laptop"><div className="screen">
              {shown.map((p) => (
                <Img key={p.id} src={p.cover} alt="" now priority={p.id === projects[0].id}
                  sizes="(max-width: 1023px) 70vw, (max-width: 1279px) 40vw, 34vw"
                  className={`device-shot ${p.id === current.id ? "is-on" : ""}`} />
              ))}
            </div><span className="laptop-base" /></div>
            <div {...build(11, "Phone")} className="device phone"><div className="screen">
              {shown.map((p) => (
                <Img key={p.id} src={p.phone} alt="" kind="phone" now priority={p.id === projects[0].id}
                  sizes="(max-width: 1023px) 16vw, 9vw"
                  className={`device-shot ${p.id === current.id ? "is-on" : ""}`} />
              ))}
            </div></div>
          </div>
        </div>
      </div>
    </section>
  );
}
