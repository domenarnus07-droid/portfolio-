// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Rentgen: krog pod miško pokaže nekaj vrstic prave kode tistega dela strani,
// nad katerim je miška (data/xray.ts). Na dotik ga ni.
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { ProjectId } from "@/data/projects";
import { xray } from "@/data/xray";
import { tokens } from "@/lib/tokens";

export function XRay({ id, children }: { id: ProjectId; children: ReactNode }) {
  const lens = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  const [part, setPart] = useState(0);
  const parts = xray[id];

  function move(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse" || !lens.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    lens.current.style.translate = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
    setPart(Math.min(parts.length - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * parts.length))));
    setOn(true);
  }

  return (
    <span className="xray" onPointerMove={move} onPointerLeave={() => setOn(false)}>
      {children}
      <span ref={lens} aria-hidden="true" className={`xray-lens ${on ? "is-on" : ""}`}>
        <code>
          {parts[part].split("\n").map((line, i) => (
            <span key={i} className="block">
              {tokens(line).map((t, j) => <span key={j} style={{ color: `var(${t.color})` }}>{t.text}</span>)}
            </span>
          ))}
        </code>
      </span>
    </span>
  );
}
