// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Posnetki projekta z napisi. Klik odpre povečavo v elementu <dialog>
// (tipka Esc in zadržan fokus sta že vgrajena v brskalnik). Slika zraste iz
// svojega mesta na strani in se ob zapiranju vrne vanj.
import { useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { useI18n } from "@/lib/i18n";
import { reducedMotion } from "@/lib/viewTransition";
import { Img } from "./Img";
import { Close, Left, Right, Zoom } from "./icons";

const RATIO = 1.6; // vsi posnetki so 16:10
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

export function Gallery({ images, captions }: { images: string[]; captions: string[] }) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const closing = useRef(false);
  const [active, setActive] = useState<number | null>(null);
  const many = images.length > 1;

  // Premik velike slike na mesto male, ali null, kadar male ni na zaslonu.
  function toThumb(i: number) {
    const from = thumbs.current[i]?.getBoundingClientRect();
    const big = dialog.current?.querySelector("img");
    if (!from || !big || reducedMotion() || from.bottom < 0 || from.top > innerHeight) return null;
    const box = big.getBoundingClientRect();
    const scale = from.width / Math.min(box.width, box.height * RATIO);
    const x = from.left + from.width / 2 - box.left - box.width / 2;
    const y = from.top + from.height / 2 - box.top - box.height / 2;
    return { big, small: `translate(${x}px, ${y}px) scale(${scale})` };
  }

  function show(i: number) {
    flushSync(() => setActive(i));
    dialog.current?.showModal();
    const m = toThumb(i);
    m?.big.animate({ transform: [m.small, "none"] }, { duration: 420, easing: EASE });
  }

  function close() {
    if (closing.current || active === null) return;
    const m = toThumb(active);
    if (!m) return dialog.current?.close();
    closing.current = true;
    dialog.current?.classList.add("is-closing");
    m.big.animate({ transform: ["none", m.small] }, { duration: 300, easing: EASE, fill: "forwards" })
      .finished.finally(() => dialog.current?.close());
  }

  function closed() {
    closing.current = false;
    dialog.current?.classList.remove("is-closing");
    setActive(null);
  }

  const move = (step: number) => {
    if (!closing.current) setActive((a) => ((a ?? 0) + step + images.length) % images.length);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") move(1);
    if (e.key === "ArrowLeft") move(-1);
  };
  // Mala slika je že naložena, zato je pod veliko, dokler se ta ne prenese.
  const small = active === null ? "" : thumbs.current[active]?.querySelector("img")?.currentSrc;

  return (
    <>
      <ul className={`grid gap-8 sm:grid-cols-2 ${images.length === 3 ? "lg:grid-cols-3" : ""}`}>
        {images.map((src, i) => (
          <li key={src}>
            <button ref={(el) => { thumbs.current[i] = el; }} type="button" onClick={() => show(i)}
              aria-label={`${t.projects.zoom}: ${captions[i]}`} className={`shot shot-zoom ${active === i ? "is-lifted" : ""}`}>
              <Img src={src} alt="" sizes="(max-width: 640px) 100vw, 46vw" />
              <span className="shot-icon"><Zoom /></span>
            </button>
            <p className="mt-2.5 text-sm text-muted">{captions[i]}</p>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} className="lightbox" aria-label={t.projects.gallery} onKeyDown={onKey} onClose={closed}
        onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => e.target === e.currentTarget && close()}>
        {active !== null && (
          <figure>
            <Img key={active} src={images[active]} alt={captions[active]} width={1600} height={1000} now sizes="95vw" className="h-auto w-full rounded-lg"
              style={small ? { background: `url("${small}") center / contain no-repeat` } : undefined} />
            <figcaption className="mt-3 flex items-center justify-between gap-4">
              <span>{captions[active]}</span>
              <span className="flex shrink-0 gap-2">
                {many && <button type="button" onClick={() => move(-1)} aria-label={t.projects.prevImg} className="icon-btn"><Left /></button>}
                {many && <button type="button" onClick={() => move(1)} aria-label={t.projects.nextImg} className="icon-btn"><Right /></button>}
                <button type="button" onClick={close} aria-label={t.projects.close} className="icon-btn"><Close /></button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
