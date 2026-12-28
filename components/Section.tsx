// © 2026 Domen Arnuš. Vse pravice pridržane.
// Razdelek strani z naslovom. "split" postavi naslov levo in vsebino desno.
// Naslov se ob prihodu v vidno polje mehko pokaže (PageEffects, [data-reveal]). Vsebina ne:
// velika prosojna plast bi se narisala dvakrat in zaustavila drsenje.
import type { ReactNode } from "react";

export function Section({ id, title, desc, split, children }: {
  id: string;
  title: string;
  desc?: ReactNode;
  split?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="band">
      <div className={`container-px ${split ? "split" : ""}`}>
        <header data-reveal className={split ? "" : "mb-8 lg:mb-10"}>
          <h2 id={`${id}-title`} className="heading text-h2">{title}</h2>
          {desc && <p className="mt-4 max-w-xl text-lg text-muted">{desc}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
