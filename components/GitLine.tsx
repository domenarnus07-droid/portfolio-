// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Git veja ob levem robu prve strani: glavna črta teče od vrha do dna, projekti
// so odcepi. Osvetli se do mesta, do katerega je obiskovalec prišel.
// Ob skoku iz menija po njej steče svetloba do izbranega razdelka.
// Mere se preberejo samo ob spremembi velikosti, med drsenjem se bere le scrollY.
import { useEffect, useRef, useState } from "react";
import { JUMP } from "@/lib/useGo";
import { reducedMotion } from "@/lib/viewTransition";

type Dot = { x: number; y: number; id?: string };
type Branch = { d: string; at: number };
type Graph = { h: number; x: number; lane: number; top: number; dots: Dot[]; branches: Branch[] };

const SECTIONS = ["home", "services", "builder", "check", "race", "about", "changes", "contact"];

// Odcep v stezo levo od besedila in nazaj na glavno črto.
const side = (x: number, lane: number, from: number, to: number) =>
  `M${x} ${from}C${x} ${from + 24} ${lane} ${from + 16} ${lane} ${from + 40}V${to - 40}C${lane} ${to - 16} ${x} ${to - 24} ${x} ${to}`;

function measure(root: HTMLElement): Graph | null {
  const box = root.getBoundingClientRect();
  const rect = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { left: r.left - box.left, top: r.top - box.top, bottom: r.bottom - box.top, mid: (r.top + r.bottom) / 2 - box.top };
  };
  const heading = (id: string) => root.querySelector(`#${id} :is(h1, h2)`);
  const h1 = heading("home");
  const featured = root.querySelector("#projects");
  const tiles = Array.from(root.querySelectorAll(".tile"));
  if (!h1 || !featured || !tiles.length) return null;

  const gutter = rect(h1).left;
  const x = Math.round(gutter * 0.4);
  const lane = Math.round(gutter * 0.4 + Math.min(24, gutter * 0.3));
  const wide = gutter >= 40;
  const dots: Dot[] = SECTIONS.flatMap((id) => {
    const el = heading(id);
    return el ? [{ x, y: rect(el).mid, id }] : [];
  });
  const branches: Branch[] = [];

  const f = rect(featured);
  const title = featured.querySelector("h2")!;
  dots.push({ x: wide ? lane : x, y: rect(title).mid, id: "projects" });
  if (wide) branches.push({ d: side(x, lane, f.top + 40, f.bottom - 40), at: f.top + 40 });

  for (const tile of tiles) {
    const r = rect(tile);
    const y = rect(tile.querySelector("h3")!).mid;
    // Odcep je pri naslovu že v svoji stezi, tudi ko je vrstica nizka.
    const from = Math.min(r.top + 40, y - 46);
    dots.push({ x: wide ? lane : x, y });
    if (wide) branches.push({ d: side(x, lane, from, r.bottom - 40), at: from });
  }
  return { h: box.height, x, lane, top: dots[0].y, dots, branches };
}

export function GitLine() {
  const ref = useRef<HTMLDivElement>(null);
  const [graph, setGraph] = useState<Graph | null>(null);

  useEffect(() => {
    const root = ref.current!.parentElement!;
    const resize = new ResizeObserver(() => setGraph(measure(root)));
    resize.observe(root);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!graph || !el) return;
    const line = el.querySelector<HTMLElement>(".git-lit")!;
    const marks = Array.from(el.querySelectorAll<HTMLElement | SVGElement>("[data-at]"), (m) => ({ m, at: Number(m.dataset.at) }));
    const offset = el.parentElement!.getBoundingClientRect().top + scrollY;
    const length = graph.h - graph.top;
    let frame = 0;

    function update() {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      // Na vrhu je osvetljeno do sredine zaslona, na dnu do konca.
      const head = scrollY - offset + innerHeight * (0.5 + 0.5 * Math.min(1, scrollY / Math.max(1, max)) ** 4);
      line.style.transform = `scaleY(${Math.min(1, Math.max(0, (head - graph!.top) / length))})`;
      for (const { m, at } of marks) m.classList.toggle("is-on", head >= at);
    }
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
    };
  }, [graph]);

  // Svetloba je vezana na drsenje strani, zato je ves čas vidna in prispe hkrati z njo.
  useEffect(() => {
    const el = ref.current;
    if (!graph || !el || reducedMotion()) return;
    const light = el.querySelector<HTMLElement>(".git-light")!;
    let frame = 0;

    function jump(e: Event) {
      const id = (e as CustomEvent<string>).detail;
      const i = graph!.dots.findIndex((d) => d.id === id);
      const section = document.getElementById(id);
      if (i < 0 || !section) return;
      const dot = el!.querySelectorAll<HTMLElement>(".git-dot")[i];
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const from = scrollY;
      const to = Math.min(max, Math.max(0, section.getBoundingClientRect().top + from - margin));
      const top = el!.getBoundingClientRect().top + from;
      const y0 = Math.max(graph!.top, from - top + innerHeight / 2);
      const y1 = graph!.dots[i].y;
      const started = performance.now();
      const turn = y1 < y0 ? " scaleY(-1)" : "";

      function step(now: number) {
        const p = Math.abs(to - from) < 2 ? 1 : Math.min(1, Math.max(0, (scrollY - from) / (to - from)));
        light.style.transform = `translateY(${(y0 + (y1 - y0) * p).toFixed(1)}px)${turn}`;
        light.style.opacity = "1";
        if (p < 0.995 && now - started < 2500) {
          frame = requestAnimationFrame(step);
          return;
        }
        light.style.opacity = "0";
        if (p >= 0.995) dot.animate(
          [{ boxShadow: "0 0 0 0 rgb(var(--color-primary) / 0.7)" }, { boxShadow: "0 0 0 22px rgb(var(--color-primary) / 0)" }],
          { duration: 750, easing: "ease-out" });
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(step);
    }
    addEventListener(JUMP, jump);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener(JUMP, jump);
    };
  }, [graph]);

  return (
    <div ref={ref} className="git" aria-hidden="true">
      {graph && (
        <>
          <span className="git-main" style={{ left: graph.x - 1, top: graph.top }} />
          <span className="git-main git-lit" style={{ left: graph.x - 1, top: graph.top }} />
          <span className="git-light" style={{ left: graph.x }} />
          <svg width={graph.lane + 2} height={graph.h} fill="none">
            {graph.branches.map((b) => (
              <g key={b.d}>
                <path d={b.d} />
                <path d={b.d} pathLength={1} data-at={b.at} className="git-branch" />
              </g>
            ))}
          </svg>
          {graph.dots.map((d) => (
            <span key={`${d.x} ${d.y}`} data-at={d.y} className="git-dot" style={{ left: d.x, top: d.y }} />
          ))}
        </>
      )}
    </div>
  );
}
