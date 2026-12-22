// Razdelek strani z naslovom. Vsebina se ob prihodu v vidno polje mehko pokaže
// (glej PageEffects in [data-reveal] v globals.css).
import type { ReactNode } from "react";

export function Section({
  id,
  title,
  desc,
  children,
}: {
  id: string;
  title?: string;
  desc?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={title ? `${id}-title` : undefined}
      className="band"
    >
      <div className="container-px" data-reveal>
        {title && (
          <header className="mb-10 max-w-2xl">
            <h2 id={`${id}-title`} className="heading text-h2">{title}</h2>
            {desc && <p className="mt-3 text-muted">{desc}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
