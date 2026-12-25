// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Brez povezave: igrica s kačo in gumb nazaj na stran, ki se ni odprla (njen naslov je za #).
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { localHref } from "@/lib/langs";
import Snake from "./Snake";

// Samo pot na tej strani, nikoli tuj naslov.
function wanted(home: string) {
  try {
    const url = new URL(decodeURIComponent(location.hash.slice(1)) || home, location.origin);
    if (url.origin === location.origin) return url.pathname + url.search + url.hash;
  } catch {}
  return home;
}

export function Offline() {
  const { t, lang } = useI18n();
  const o = t.offline;
  const [game, setGame] = useState(0); // 0: stran še ni oživela
  const [score, setScore] = useState<{ score: number; record: boolean } | null>(null);
  const [back, setBack] = useState(false); // povezava se je vrnila

  useEffect(() => {
    setGame(1);
    const on = () => setBack(true);
    const off = () => setBack(false);
    addEventListener("online", on);
    addEventListener("offline", off);
    return () => {
      removeEventListener("online", on);
      removeEventListener("offline", off);
    };
  }, []);

  return (
    <div className="container-px grid min-h-[80svh] content-center items-center gap-8 py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
      <div>
        <h1 className="text-h1 font-semibold">{o.title}</h1>
        <p className={`mt-4 text-lg ${back ? "text-ok" : "text-muted"}`} role="status">{back ? o.back : o.text}</p>
        <button type="button" className="btn btn-primary mt-8" onClick={() => location.assign(wanted(localHref(lang, "/")))}>{o.again}</button>
      </div>
      <div className="term">
        <div className="h-[26rem] p-4">
          {score !== null ? (
            <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
              <p className="text-base">{t.terminal.over} <b className="font-normal text-fg">{score.score}</b></p>
              {score.record && <p className="tok-str">{t.terminal.record}</p>}
              <button type="button" className="btn btn-ghost font-sans" onClick={() => { setScore(null); setGame((n) => n + 1); }}>{t.terminal.retry}</button>
            </div>
          ) : game > 0 && <Snake key={game} onEnd={(points, record) => setScore({ score: points, record })} />}
        </div>
      </div>
    </div>
  );
}
