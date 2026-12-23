// © 2026 Domen Arnuš. Vse pravice pridržane.
// Prava koda strani za ozadje na vrhu (components/CodeField.tsx).
// Prebere se samo ob gradnji, zato strežnik izvornih datotek pozneje ne rabi.
import { readFileSync } from "fs";
import { join } from "path";

export const dynamic = "force-static";

export function GET() {
  const code = ["Hero", "CodeField"].map((f) => readFileSync(join(process.cwd(), "components", `${f}.tsx`), "utf8"));
  // Uvozi na začetku datoteke niso zanimivi, zato se koda začne pri prvi konstanti.
  const text = "// © 2026 Domen Arnuš\n" + code.map((c) => c.slice(c.search(/^const /m))).join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
