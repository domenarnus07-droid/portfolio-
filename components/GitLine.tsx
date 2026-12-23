"use client";

// Git veja ob levem robu prve strani: glavna črta teče od vrha do dna, projekti
// so odcepi. Osvetli se do mesta, do katerega je obiskovalec prišel.
// Mere se preberejo samo ob spremembi velikosti, med drsenjem se bere le scrollY.
import { useEffect, useRef, useState } from "react";

type Dot = { x: number; y: number };
type Branch = { d: string; at: number };
type Graph = { w: number; h: number; x: number; top: number; dots: Dot[]; branches: Branch[] };

const SECTIONS = ["home", "services", "about", "changes", "contact"];

// Odcep v stezo levo od besedila in nazaj na glavno črto.
const side = (x: number, lane: number, from: number, to: number) =>
  `M${x} ${from}C${x} ${from + 24} ${lane} ${from + 16} ${lane} ${from + 40}V${to - 40}C${lane} ${to - 16} ${x} ${to - 24} ${x} ${to}`;

// Odcep čez polja projektov do desnega stolpca.
const across = (x: number, lane: number, from: number, to: number) =>
  `M${x} ${from - 38}Q${x} ${from - 18} ${x + 20} ${from - 18}H${lane - 20}Q${lane} ${from - 18} ${lane} ${from + 2}` +
  `V${to - 2}Q${lane} ${to + 18} ${lane - 20} ${to + 18}H${x + 20}Q${x} ${to + 18} ${x} ${to + 38}`;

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
    return el ? [{ x, y: rect(el).mid }] : [];
  });
  const branches: Branch[] = [];

  const f = rect(featured);
  const title = featured.querySelector("h2")!;
  dots.push({ x: wide ? lane : x, y: rect(title).mid });
  if (wide) branches.push({ d: side(x, lane, f.top + 40, f.bottom - 40), at: f.top + 40 });

  const columns = rect(tiles[tiles.length - 1]).left > rect(tiles[0]).left + 10;
  const first = rect(tiles[0]);
  tiles.forEach((tile, i) => {
    const r = rect(tile);
    const h3 = rect(tile.querySelector("h3")!);
    const own = columns && i > 0 ? Math.round(r.left + (h3.left - r.left) * 0.45) : wide ? lane : x;
    dots.push({ x: own, y: h3.mid });
    if (columns && i === 1) branches.push({ d: across(x, own, first.top, first.bottom), at: first.top - 38 });
    if (wide && !(columns && i > 0)) branches.push({ d: side(x, lane, r.top + 6, r.bottom - 6), at: r.top + 6 });
  });
  return { w: box.width, h: box.height, x, top: dots[0].y, dots, branches };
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

  return (
    <div ref={ref} className="git" aria-hidden="true">
      {graph && (
        <>
          <span className="git-main" style={{ left: graph.x - 1, top: graph.top }} />
          <span className="git-main git-lit" style={{ left: graph.x - 1, top: graph.top }} />
          <svg width={graph.w} height={graph.h} fill="none">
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
