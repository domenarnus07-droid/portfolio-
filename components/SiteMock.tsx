// © 2026 Domen Arnuš. Vse pravice pridržane.
// Pomanjšana stran za "Sestavi si stran". Ista koda je na računalniku in telefonu,
// razporeditev se zamenja sama glede na obliko okvirja (container query v globals.css).
import type { Dict } from "@/lib/dict/sl";
import type { Design } from "@/lib/mock";
import { Scene, Thumb } from "./MockArt";

const SLOTS = ["9.00", "10.30", "13.00"];

export function SiteMock({ design, text, name }: { design: Design; text: Dict["builder"]["kinds"]["obrt"]; name: string }) {
  return (
    <div className={`mock is-${design.tone} is-${design.font} is-${design.kind}`}>
      <div className="mock-page">
        <div className="mock-nav">
          <span className="mock-name"><i>{name[0]}</i><span>{name}</span></span>
          <span className="mock-links">{text.nav.map((n) => <span key={n}>{n}</span>)}</span>
          <span className="mock-menu"><i /><i /></span>
        </div>
        <div className="mock-hero">
          <div className="mock-copy">
            <p key={text.head} className="mock-head">{text.head}</p>
            <p className="mock-text">{text.text}</p>
            {design.kind === "salon" && <p className="mock-slots">{SLOTS.map((x, i) => <span key={x} className={i === 1 ? "is-on" : undefined}>{x}</span>)}</p>}
            <p className="mock-actions"><span>{text.button}</span><span>{text.nav[0]}</span></p>
          </div>
          <div className="mock-art"><Scene kind={design.kind} /></div>
        </div>
        <div className="mock-cards">
          {text.cards.map(([title, about], i) => (
            <div key={title}><span className="mock-thumb"><Thumb kind={design.kind} i={i} /></span><p><b>{title}</b><span>{about}</span></p></div>
          ))}
        </div>
      </div>
    </div>
  );
}
