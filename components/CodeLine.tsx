// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Avtorske pravice kot vrstica kode: const avtor = "Domen Arnuš"; // © 2026 …
// Na dnu strani se natipka znak za znakom, kazalec na koncu utripa. Neizpisani znaki
// so že na svojem mestu, samo nevidni, zato se vrstica med tipkanjem ne premika.
import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { siteConfig } from "@/lib/siteConfig";
import { tokens, type Token } from "@/lib/tokens";
import { useSeen } from "@/lib/useSeen";

const KEY = 34; // ms na znak

export function CodeLine({ year }: { year: string | undefined }) {
  const { t } = useI18n();
  const box = useRef<HTMLParagraphElement>(null);
  const [typed, setTyped] = useState<number | null>(null); // null: čaka na začetek
  const parts = [`const ${t.footer.author} = "${siteConfig.name}";`, `// © ${year} ${t.footer.rights}`];
  const length = parts.join("").length;

  useSeen(box, () => {
    const start = performance.now();
    const timer = setInterval(() => {
      const n = Math.floor((performance.now() - start) / KEY);
      setTyped(n);
      if (n >= length) clearInterval(timer);
    }, KEY);
    return () => clearInterval(timer);
  }, 1);

  let left = typed ?? length;
  const piece = ({ text, color }: Token, i: number) => {
    const shown = text.slice(0, Math.max(0, left));
    // Kazalec stoji za zadnjim izpisanim znakom.
    const caret = left > 0 && left <= text.length;
    left -= text.length;
    return (
      <span key={i} style={{ color: `var(${color})` }}>
        {shown}{caret && <i className="code-line-caret" />}<span className="opacity-0">{text.slice(shown.length)}</span>
      </span>
    );
  };

  return (
    <p ref={box} className={`code-line ${typed === null ? "is-waiting" : ""}`}>
      <span className="sr-only">© {year} {siteConfig.name}. {t.footer.rights}</span>
      {parts.map((part) => <code key={part} aria-hidden="true">{tokens(part).map(piece)}</code>)}
    </p>
  );
}
