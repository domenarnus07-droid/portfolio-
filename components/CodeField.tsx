"use client";

// Ozadje vrha: izvorna koda te strani. Zatemnjena je ves čas, okoli miške
// pa se osvetli v barvah urejevalnika. Besedilo se nariše enkrat,
// potem se premika samo okno z mehkim robom.
import { useEffect, useRef } from "react";
import { reducedMotion } from "@/lib/viewTransition";

const SIZE = 14;
const LINE = 26;
const RADIUS = 340;
const INDENT = 9; // prazen rob ob besedilu, v znakih
const TOKEN = /(\/\/.*)|("[^"]*"|`[^`]*`)|\b(import|from|export|function|const|let|return|if|new|for|of|typeof|type|async|await|true|false|null)\b|([A-Za-z_]\w*(?=\())/g;

type Piece = { text: string; x: number; y: number; color: string };

function layout(code: string, width: number, height: number, char: number): Piece[] {
  const lines = code.split("\n").filter((l) => l.trim());
  const columns = Math.floor(width / char) - INDENT;
  return Array.from({ length: Math.ceil(height / LINE) }, (_, row) => {
    const line = lines[row % lines.length].slice(0, columns);
    const pieces: Piece[] = [];
    let at = 0;
    const add = (text: string, color: string) => {
      if (text.trim()) pieces.push({ text, x: (at + INDENT) * char, y: row * LINE + LINE / 2, color });
      at += text.length;
    };
    for (const m of line.matchAll(TOKEN)) {
      add(line.slice(at, m.index), "--tok-var");
      add(m[0], m[1] ? "--tok-cmt" : m[2] ? "--tok-str" : m[3] ? "--tok-key" : "--tok-fn");
    }
    add(line.slice(at), "--tok-var");
    return pieces;
  }).flat();
}

export function CodeField() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    const area = el.closest("section")!;
    const [dim, lit] = Array.from(el.querySelectorAll("canvas"));
    const lens = lit.parentElement!;
    const light = { x: 0, y: 0, a: 0, tx: 0, ty: 0, ta: 0 };
    let code = "";
    let frame = 0;
    let dpr = 1;
    let lastScroll = scrollY;

    function paint() {
      // Platno sega samo do zaslonov, da je površina čim manjša.
      const { width, top } = el.getBoundingClientRect();
      const height = Math.round(el.nextElementSibling!.getBoundingClientRect().top - top);
      if (!code || !width) return;
      dpr = Math.min(devicePixelRatio, 2);
      const css = getComputedStyle(el);
      const font = `${SIZE}px ${css.fontFamily}`;
      for (const [canvas, plain] of [[dim, true], [lit, false]] as const) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        const c = canvas.getContext("2d")!;
        c.scale(dpr, dpr);
        c.font = font;
        c.textBaseline = "middle";
        c.globalAlpha = plain ? 0.38 : 1;
        for (const p of layout(code, width, height, c.measureText("0").width)) {
          c.fillStyle = css.getPropertyValue(plain ? "--tok-cmt" : p.color);
          c.fillText(p.text, p.x, p.y);
        }
        // Ob levem robu in nad zaslonoma koda izgine, da se z ničimer ne prekriva.
        c.globalAlpha = 1;
        c.globalCompositeOperation = "destination-in";
        for (const [x, y, from, to] of [[width, 0, 0.06, 0.3], [0, height, 1, 0.65]]) {
          const g = c.createLinearGradient(0, 0, x, y);
          g.addColorStop(from, "transparent");
          g.addColorStop(to, "#000");
          c.fillStyle = g;
          c.fillRect(0, 0, width, height);
        }
      }
      shine();
    }

    // Okno z mehkim robom potuje z lučjo, koda v njem pa miruje. Oboje je samo
    // transform in prosojnost, zato se med premikanjem nič ne nariše na novo.
    function shine() {
      const x = light.x - RADIUS;
      const y = light.y - RADIUS;
      lens.style.transform = `translate(${x}px, ${y}px)`;
      lit.style.transform = `translate(${-x}px, ${-y}px)`;
      lens.style.opacity = String(light.a);
    }

    function step() {
      light.x += (light.tx - light.x) * 0.14;
      light.y += (light.ty - light.y) * 0.14;
      light.a += (light.ta - light.a) * 0.08;
      shine();
      const moving = Math.abs(light.tx - light.x) + Math.abs(light.ty - light.y) > 0.5 || Math.abs(light.ta - light.a) > 0.01;
      frame = moving ? requestAnimationFrame(step) : 0;
    }

    function aim(x: number, y: number) {
      Object.assign(light, { tx: x, ty: y, ta: 0.95 });
      if (!frame) frame = requestAnimationFrame(step);
    }
    // Dokler miške ni, luč počiva nad zaslonoma. Ko odide, ostane, kjer je.
    const rest = () => aim(el.clientWidth * 0.45, el.clientHeight * 0.24);
    const follow = (e: PointerEvent) => {
      // Med drsenjem brskalnik sam javlja premike miške; takrat luč miruje.
      if (e.pointerType !== "mouse" || scrollY !== lastScroll) {
        lastScroll = scrollY;
        return;
      }
      const r = el.getBoundingClientRect();
      aim(e.clientX - r.left, e.clientY - r.top);
    };

    const resize = new ResizeObserver(paint);
    const theme = new MutationObserver(paint);
    let alive = true;
    Promise.all([
      fetch("/koda.txt").then((r) => (r.ok ? r.text() : "")),
      // Samo prva družina: nadomestna je sistemska in je na nekaterih napravah ni.
      document.fonts.load(`${SIZE}px ${getComputedStyle(el).fontFamily.split(",")[0]}`, "const č").catch(() => {}),
    ]).then(([text]) => {
      if (!alive || !text) return;
      code = text;
      resize.observe(el);
      theme.observe(document.documentElement, { attributeFilter: ["class", "data-accent"] });
      el.classList.add("is-on");
      rest();
      if (reducedMotion()) return;
      area.addEventListener("pointermove", follow, { passive: true });
    }, () => {});

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      area.removeEventListener("pointermove", follow);
    };
  }, []);

  return <div ref={box} className="code-field" aria-hidden="true"><canvas /><div className="code-lens"><canvas /></div></div>;
}
