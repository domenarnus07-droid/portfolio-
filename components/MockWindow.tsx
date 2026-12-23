// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Okno predogleda, ki mu obiskovalec premika desni rob. Stran v njem se sama prerazporedi
// (container query v globals.css). Ob prvem prihodu na zaslon se enkrat zoži in vrne.
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useSeen } from "@/lib/useSeen";
import { Drag } from "./icons";

const MIN = 32; // delež polne širine, ki je videti kot telefon
const PHONE = 390, DESKTOP = 1280;
const clamp = (v: number) => Math.min(100, Math.max(MIN, v));

export function MockWindow({ address, label, children }: { address: string; label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(100);
  const [dragging, setDragging] = useState(false);
  const touched = useRef(false);
  const px = Math.round(PHONE + ((size - MIN) / (100 - MIN)) * (DESKTOP - PHONE));

  useSeen(box, () => {
    // Prikaz počaka, da se drsenje ustavi; kdor gre samo mimo, ga ne sproži.
    let timer: ReturnType<typeof setTimeout>;
    let last = NaN;
    const go = (steps: [number, number][]) => {
      const [[to, wait], ...rest] = steps;
      if (touched.current) return;
      setSize(to);
      if (rest.length) timer = setTimeout(go, wait, rest);
    };
    const still = () => {
      const r = box.current!.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      if (scrollY === last) return go([[62, 900], [MIN, 1600], [100, 0]]);
      last = scrollY;
      timer = setTimeout(still, 400);
    };
    still();
    return () => clearTimeout(timer);
  }, 0.9);

  function move(e: PointerEvent) {
    if (!dragging || !box.current) return;
    const { left, width } = box.current.getBoundingClientRect();
    setSize(clamp(((e.clientX - left) / width) * 100));
  }
  function key(e: KeyboardEvent) {
    const step = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, Home: -100, End: 100 }[e.key];
    if (!step) return;
    e.preventDefault();
    touched.current = true;
    setSize((s) => clamp(s + step));
  }
  const drop = () => setDragging(false);

  return (
    <div ref={box} className={`builder-window ${dragging ? "is-dragging" : ""} ${size > 48 ? "" : "is-narrow"}`} style={{ "--w": `${size}%` } as CSSProperties}>
      <div className="builder-screen">
        <p className="builder-bar"><i /><i /><i />{size > 48 && <span>{address}</span>}<b>{px} px</b></p>
        {children}
      </div>
      <div className="builder-rail">
        <span role="slider" tabIndex={0} aria-label={label} aria-valuemin={PHONE} aria-valuemax={DESKTOP} aria-valuenow={px} aria-valuetext={`${px} px`}
          className="builder-edge" title={label} onKeyDown={key}
          onPointerDown={(e) => { touched.current = true; e.currentTarget.setPointerCapture(e.pointerId); setDragging(true); }}
          onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}><Drag /></span>
      </div>
    </div>
  );
}
