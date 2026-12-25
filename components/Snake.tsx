// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Igrica v terminalu. Tipke: puščice ali WASD, na telefonu poteg s prstom, Esc konča.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useI18n } from "@/lib/i18n";
import { dateLocale } from "@/lib/langs";
import { saveSnake, snakeBest } from "@/lib/snakeBest";
import { reducedMotion } from "@/lib/viewTransition";

const H = 14;
type Cell = [number, number];
type Game = { snake: Cell[]; food: Cell; score: number };
const TURNS: Record<string, Cell> = {
  arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
  arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
};
const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];

function newFood(snake: Cell[], W: number): Cell {
  for (;;) {
    const food: Cell = [Math.floor(Math.random() * W), Math.floor(Math.random() * H)];
    if (!snake.some((c) => same(c, food))) return food;
  }
}

// Korak v ms: z vsako točko je kača za dvajsetino hitrejša, a še vedno vodljiva.
const SLOW = 160, FAST = 62;
const pace = (score: number) => Math.max(FAST, SLOW * 0.95 ** score);

const START: Cell[] = [[6, 7], [5, 7], [4, 7]];

export default function Snake({ onEnd }: { onEnd: (score: number, record: boolean) => void }) {
  const { t, lang } = useI18n();
  const [best] = useState(snakeBest);
  const board = useRef<HTMLDivElement>(null);
  const [W] = useState(() => (matchMedia("(max-width: 639px)").matches ? 15 : 20)); // na telefonu je polje ožje
  const [game, setGame] = useState<Game>({ snake: START, food: [11, 7], score: 0 });
  const now = useRef(game);
  const moves = useRef<Cell[]>([]); // zavoji, ki še čakajo na svoj korak
  const heading = useRef<Cell>([1, 0]);
  const running = useRef(false); // kača počaka na prvo tipko ali poteg
  const touch = useRef<Cell | null>(null);
  const end = useRef(finish);
  end.current = finish;

  function finish(score: number) {
    onEnd(score, saveSnake(score));
  }

  function turn(next: Cell) {
    const last = moves.current[moves.current.length - 1] ?? heading.current;
    if (last[0] + next[0] === 0 && last[1] + next[1] === 0) return; // obrat vase ni mogoč
    if (!same(last, next) && moves.current.length < 3) moves.current.push(next);
    running.current = true;
  }

  useEffect(() => {
    board.current?.focus({ preventScroll: true });
    // Na telefonu je gumb pod poljem, zato polje najprej pride v celoti na zaslon.
    const { top, bottom } = board.current!.getBoundingClientRect();
    if (top < 90 || bottom > innerHeight) board.current!.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" });
    let timer = setTimeout(function step() {
      const { snake, food, score } = now.current;
      if (running.current && !document.hidden) {
        heading.current = moves.current.shift() ?? heading.current;
        const head: Cell = [snake[0][0] + heading.current[0], snake[0][1] + heading.current[1]];
        const ate = same(head, food);
        const body = ate ? snake : snake.slice(0, -1);
        const out = head[0] < 0 || head[1] < 0 || head[0] >= W || head[1] >= H;
        if (out || body.some((c) => same(c, head))) return end.current(score);
        const next = [head, ...body];
        now.current = { snake: next, food: ate ? newFood(next, W) : food, score: score + (ate ? 1 : 0) };
        setGame(now.current);
      }
      timer = setTimeout(step, pace(now.current.score));
    }, SLOW);
    return () => clearTimeout(timer);
  }, [W]);

  function drag(e: PointerEvent) {
    if (!touch.current) return;
    const x = e.clientX - touch.current[0], y = e.clientY - touch.current[1];
    if (Math.max(Math.abs(x), Math.abs(y)) < 18) return;
    turn(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]);
    touch.current = [e.clientX, e.clientY];
  }

  const place = ([x, y]: Cell) => ({ transform: `translate(${x * 100}%, ${y * 100}%)` });
  return (
    <div className="snake">
      <p className="snake-info"><span>{t.terminal.score}: <b>{game.score}</b></span>
        <span className="hidden sm:inline">{t.terminal.speed}: <b>{(SLOW / pace(game.score)).toLocaleString(dateLocale(lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}×</b></span>
        <span>{t.terminal.best}: <b>{Math.max(best, game.score)}</b></span>
        <button type="button" className="term-link" onClick={() => finish(game.score)}>{t.terminal.stop}</button></p>
      <div ref={board} tabIndex={0} role="application" aria-label={t.terminal.snakeKeys} className="snake-board" style={{ "--cols": W } as CSSProperties}
        onKeyDown={(e) => {
          if (e.key === "Escape") return finish(game.score);
          const next = TURNS[e.key.toLowerCase()];
          if (!next || e.ctrlKey || e.metaKey) return;
          e.preventDefault();
          turn(next);
        }}
        onPointerDown={(e) => { touch.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={drag} onPointerUp={() => { touch.current = null; }} onPointerCancel={() => { touch.current = null; }}>
        <span className="snake-food" style={place(game.food)} />
        {game.snake.map((c, i) => <span key={i} className={i ? "snake-body" : "snake-head"} style={place(c)} />)}
      </div>
      <p className="snake-keys">{t.terminal.snakeKeys}</p>
    </div>
  );
}
