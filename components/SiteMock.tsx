// © 2026 Domen Arnuš. Vse pravice pridržane.
// Pomanjšana stran za "Sestavi si stran". Ista koda je na računalniku in telefonu,
// razporeditev se zamenja sama glede na obliko okvirja (container query v globals.css).
import type { CSSProperties, ReactNode } from "react";
import type { Dict } from "@/lib/dict/sl";
import { COLORS, type Design } from "@/lib/mock";

const ART: Record<Design["kind"], ReactNode> = {
  obrt: <><path d="m4 11 8-7 8 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5.5h4V20" /></>,
  trgovina: <><path d="M5.5 8h13l1 12h-15z" /><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" /></>,
  gostilna: <><path d="M4.5 10h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" /><path d="M16.5 11.5h1.7a2.3 2.3 0 0 1 0 4.6h-1.9" /><path d="M8.5 7c-1-1.2 1-1.8 0-3M12.5 7c-1-1.2 1-1.8 0-3" /></>,
  salon: <><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="6.5" cy="17.5" r="2.5" /><path d="M8.6 8 20 17.5M8.6 16 20 6.5" /></>,
};

export function SiteMock({ design, text, sample }: { design: Design; text: Dict["builder"]["kinds"]["obrt"]; sample: string }) {
  const name = design.name.trim() || sample;
  const accent = COLORS[design.color][design.tone === "dark" ? 1 : 0];
  return (
    <div className={`mock is-${design.tone} is-${design.font}`} style={{ "--accent": accent } as CSSProperties}>
      <div className="mock-page">
        <div className="mock-nav">
          <span className="mock-name"><i /><span>{name}</span></span>
          <span className="mock-links">{text.nav.map((n) => <span key={n}>{n}</span>)}</span>
          <span className="mock-menu"><i /><i /><i /></span>
        </div>
        <div className="mock-hero">
          <div>
            <p key={text.head} className="mock-head">{text.head}</p>
            <p className="mock-text">{text.text}</p>
            <span className="mock-button">{text.button}</span>
          </div>
          <div className="mock-art">
            <svg key={design.kind} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round">{ART[design.kind]}</svg>
          </div>
        </div>
        <div className="mock-cards">{text.cards.map((c) => <div key={c}><i /><span>{c}</span></div>)}</div>
      </div>
    </div>
  );
}
