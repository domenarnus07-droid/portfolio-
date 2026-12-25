// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Zaslona na vrhu se rahlo obračata za miško. Spreminja se samo transform.
import { useEffect, type RefObject } from "react";
import { reducedMotion } from "./viewTransition";

const REST = { x: 3, y: -7 }; // kot v mirovanju, v stopinjah
const RANGE = { x: 3, y: 8 };

export function useTilt(area: RefObject<HTMLElement | null>, target: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const from = area.current;
    const el = target.current;
    if (!from || !el || reducedMotion() || !matchMedia("(hover: hover)").matches) return;
    const now = { ...REST };
    let goal = REST;
    let frame = 0;
    let lastScroll = scrollY;

    function step() {
      now.x += (goal.x - now.x) * 0.08;
      now.y += (goal.y - now.y) * 0.08;
      el!.style.transform = `rotateX(${now.x.toFixed(3)}deg) rotateY(${now.y.toFixed(3)}deg)`;
      frame = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.01 ? requestAnimationFrame(step) : 0;
    }
    const turn = (next: typeof REST) => {
      goal = next;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      // Med drsenjem brskalnik sam javlja premike miške; takrat zaslona mirujeta.
      if (e.pointerType !== "mouse" || scrollY !== lastScroll) {
        lastScroll = scrollY;
        return;
      }
      turn({
        x: REST.x - (e.clientY / innerHeight - 0.5) * 2 * RANGE.x,
        y: REST.y + (e.clientX / innerWidth - 0.5) * 2 * RANGE.y,
      });
    };
    const leave = () => turn(REST);
    from.addEventListener("pointermove", move, { passive: true });
    from.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      from.removeEventListener("pointermove", move);
      from.removeEventListener("pointerleave", leave);
    };
  }, [area, target]);
}
