// Razdelek strani z naslovom. Vsebina se ob prihodu v vidno polje mehko pokaže
// (glej PageEffects in [data-reveal] v globals.css).
import type { ReactNode } from "react";

export function Section({
  id,
  title,
  desc,
  tone = "plain",
  children,
}: {
  id: string;
  title?: string;
  desc?: ReactNode;
  tone?: "plain" | "raised";
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={title ? `${id}-title` : undefined}
      className={`scroll-mt-16 py-16 sm:py-24 ${tone === "raised" ? "bg-raised" : ""}`}
    >
      <div className="container-px" data-reveal>
        {title && (
          <header className="mb-10 max-w-2xl">
            <h2 id={`${id}-title`} className="text-h2 font-semibold">{title}</h2>
            {desc && <p className="mt-3 text-muted">{desc}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
