// © 2026 Domen Arnuš. Vse pravice pridržane.
// Meritve nalaganja iz brskalnika: čas in velikost vsega, kar stran prenese, da se odpre
// (do dogodka "load"). Šteje stisnjena velikost datotek, tudi ko jih ima brskalnik že
// shranjene. Slike, ki počakajo na obiskovalca (components/Img.tsx), ne štejejo: ob
// osvežitvi jih brskalnik vzame iz spomina in bi bila številka vsakič drugačna.

export const KINDS = ["html", "code", "font", "image"] as const;
export type Kind = (typeof KINDS)[number];
export type Load = { ms: number; total: number; parts: Record<Kind, number> };

function kindOf(url: string): Kind {
  const { pathname } = new URL(url, location.href);
  if (/\.(js|css)$/.test(pathname)) return "code";
  if (/\.woff2?$/.test(pathname)) return "font";
  if (/\.(webp|avif|png|jpe?g|svg|ico)$/.test(pathname)) return "image";
  return "html";
}

export function readLoad(): Load | null {
  const [page] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (!page?.loadEventStart) return null;
  const parts: Load["parts"] = { html: page.encodedBodySize, code: 0, font: 0, image: 0 };
  for (const file of performance.getEntriesByType("resource") as PerformanceResourceTiming[]) {
    if (file.responseEnd <= page.loadEventStart && file.initiatorType !== "img") parts[kindOf(file.name)] += file.encodedBodySize;
  }
  return { ms: Math.round(page.loadEventStart), total: KINDS.reduce((sum, k) => sum + parts[k], 0), parts };
}

export const kb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1000))} kB`;
