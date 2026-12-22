// Razdelek strani z naslovom. "split" postavi naslov levo in vsebino desno.
// Vsebina se ob prihodu v vidno polje mehko pokaže (PageEffects, [data-reveal]).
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
      <div className={`container-px ${split ? "split" : ""}`} data-reveal>
        <header className={split ? "" : "mb-10 lg:mb-14"}>
          <h2 id={`${id}-title`} className="heading text-h2">{title}</h2>
          {desc && <p className="mt-4 max-w-xl text-lg text-muted">{desc}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
