"use client";

// Vrh strani: predstavitev + računalnik in telefon, na katerih se menjajo
// pravi projekti. Menjava se ustavi, ko je miška na njej, ko vrh ni viden,
// ko obiskovalec sam izbere projekt ali ima vklopljeno omejeno gibanje.
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { projects } from "@/data/projects";
import { siteConfig } from "@/lib/siteConfig";
import { useI18n } from "@/lib/i18n";
import { reducedMotion } from "@/lib/viewTransition";

const STEP = 5000;

export function Hero() {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  // Ostale slike se naložijo šele po prvi, da ne upočasnijo odpiranja.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAuto(!reducedMotion());
    const timer = setTimeout(() => setReady(true), 3500);
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  const running = auto && visible && !paused;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setActive((i) => (i + 1) % projects.length), STEP);
    return () => clearTimeout(timer);
  }, [running, active]);

  function choose(i: number) {
    setAuto(false);
    setReady(true);
    setActive(i);
  }

  const current = projects[active];
  const shown = projects.filter((_, i) => i === 0 || ready || i === active);

  return (
    <section id="home" ref={ref} className="hero-glow scroll-mt-16 pt-16">
      <div className="container-px grid items-center gap-12 py-12 sm:py-16 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-muted">
            <span className="h-2 w-2 rounded-full bg-ok" />
            {t.hero.badge}
          </p>
          <h1 className="mt-5 text-h1 font-semibold">
            {t.hero.greeting} <span className="whitespace-nowrap">{siteConfig.name}</span>
          </h1>
          <p className="mt-5 max-w-md text-lg font-medium sm:text-xl">{t.hero.role}</p>
          <p className="mt-4 max-w-md text-muted">{t.hero.slogan}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#projects" className="btn btn-primary">{t.hero.ctaProjects}</a>
            <a href="#contact" className="btn btn-ghost">{t.hero.ctaContact}</a>
          </div>
        </div>

        <div onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
          <div className="devices" role="img" aria-label={`${current.title}, ${t.hero.onScreen}`}>
            <div className="laptop">
              <div className="laptop-screen">
                {shown.map((p) => (
                  <Image key={p.id} src={p.cover} alt="" fill priority={p.id === projects[0].id}
                    sizes="(max-width: 1024px) 78vw, 560px"
                    className={`device-shot ${p.id === current.id ? "is-on" : ""}`} />
                ))}
              </div>
              <div className="laptop-base" />
            </div>
            <div className="phone">
              <div className="phone-screen">
                {shown.map((p) => (
                  <Image key={p.id} src={p.phone} alt="" fill priority={p.id === projects[0].id}
                    sizes="(max-width: 1024px) 18vw, 130px"
                    className={`device-shot ${p.id === current.id ? "is-on" : ""}`} />
                ))}
              </div>
            </div>
          </div>

          <div role="group" aria-label={t.hero.pick} className="mt-7 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
            {projects.map((p, i) => (
              <button key={p.id} type="button" onClick={() => choose(i)} aria-pressed={i === active}
                className={`device-tab ${i === active ? "is-on" : ""}`}>
                <span className="device-tab-line">
                  {i === active && (
                    <span key={`${active}-${running}`} className={running ? "device-tab-run" : "device-tab-full"} />
                  )}
                </span>
                {p.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container-px">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-7 border-t border-border py-9 md:grid-cols-4">
          {t.facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse justify-end gap-1">
              <dt className="max-w-[15rem] text-sm text-muted">{f.label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
