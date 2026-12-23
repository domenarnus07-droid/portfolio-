// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Posnetki projekta z napisi. Klik odpre povečavo v elementu <dialog>
// (tipka Esc in zadržan fokus sta že vgrajena v brskalnik).
import { useRef, useState, type KeyboardEvent } from "react";
import { useI18n } from "@/lib/i18n";
import { Img } from "./Img";
import { Close, Left, Right, Zoom } from "./icons";

export function Gallery({ images, captions }: { images: string[]; captions: string[] }) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const many = images.length > 1;

  const show = (i: number) => {
    setActive(i);
    dialog.current?.showModal();
  };
  const move = (step: number) => setActive((a) => ((a ?? 0) + step + images.length) % images.length);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") move(1);
    if (e.key === "ArrowLeft") move(-1);
  };

  return (
    <>
      <ul className={`grid gap-8 sm:grid-cols-2 ${images.length === 3 ? "lg:grid-cols-3" : ""}`}>
        {images.map((src, i) => (
          <li key={src}>
            <button type="button" onClick={() => show(i)} aria-label={`${t.projects.zoom}: ${captions[i]}`} className="shot shot-zoom">
              <Img src={src} alt="" sizes="(max-width: 640px) 100vw, 46vw" />
              <span className="shot-icon"><Zoom /></span>
            </button>
            <p className="mt-2.5 text-sm text-muted">{captions[i]}</p>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} className="lightbox" aria-label={t.projects.gallery} onKeyDown={onKey}
        onClose={() => setActive(null)} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
        {active !== null && (
          <figure>
            <Img src={images[active]} alt={captions[active]} width={1600} height={1000} sizes="95vw" className="h-auto w-full rounded-lg" />
            <figcaption className="mt-3 flex items-center justify-between gap-4">
              <span>{captions[active]}</span>
              <span className="flex shrink-0 gap-2">
                {many && <button type="button" onClick={() => move(-1)} aria-label={t.projects.prevImg} className="icon-btn"><Left /></button>}
                {many && <button type="button" onClick={() => move(1)} aria-label={t.projects.nextImg} className="icon-btn"><Right /></button>}
                <button type="button" onClick={() => dialog.current?.close()} aria-label={t.projects.close} className="icon-btn"><Close /></button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
