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

// Ko stran poda service worker (app/sw.js), brskalnik velikost HTML pove nestisnjeno.
// Prava velikost je zato shranjena s prvega obiska ali prebrana z enim zahtevkom.
async function htmlSize(page: PerformanceNavigationTiming): Promise<number> {
  const key = `dc-html ${process.env.NEXT_PUBLIC_COMMIT} ${location.pathname}`;
  const swallowed = page.workerStart > 0 && page.encodedBodySize >= page.decodedBodySize;
  try {
    if (swallowed && localStorage.getItem(key)) return Number(localStorage.getItem(key));
    let size = page.encodedBodySize;
    if (swallowed) {
      const url = location.origin + location.pathname;
      await (await fetch(url)).text();
      const [again] = performance.getEntriesByName(url, "resource") as PerformanceResourceTiming[];
      size = again?.encodedBodySize || size;
    }
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith("dc-html ") && !k.startsWith(key.slice(0, key.lastIndexOf(" ")))) localStorage.removeItem(k);
    });
    localStorage.setItem(key, String(size));
    return size;
  } catch {
    return page.encodedBodySize;
  }
}

export async function readLoad(): Promise<Load | null> {
  const [page] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (!page?.loadEventStart) return null;
  const parts: Load["parts"] = { html: await htmlSize(page), code: 0, font: 0, image: 0 };
  for (const file of performance.getEntriesByType("resource") as PerformanceResourceTiming[]) {
    if (file.responseEnd <= page.loadEventStart && file.initiatorType !== "img") parts[kindOf(file.name)] += file.encodedBodySize;
  }
  return { ms: Math.round(page.loadEventStart), total: KINDS.reduce((sum, k) => sum + parts[k], 0), parts };
}

export const kb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1000))} kB`;
