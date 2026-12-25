// © 2026 Domen Arnuš. Vse pravice pridržane.
// Skripta v ozadju (service worker). Naredi eno samo stvar: ko povezave ni, namesto napake
// brskalnika pokaže stran "brez povezave" z igrico. Vse ostalo gre mimo nje naravnost v splet.
// Oznaka objave v imenu shrambe poskrbi, da se ob vsaki objavi shrani sveža različica.
import { LANGS, localHref } from "@/lib/langs";

export const dynamic = "force-static";

const PAGES = LANGS.map((l) => localHref(l.code, "/brez-povezave"));

const script = `// © 2026 Domen Arnuš. Vse pravice pridržane.
const PREFIX = "brez-povezave-";
const CACHE = PREFIX + "${(process.env.NEXT_PUBLIC_COMMIT || "lokalno").slice(0, 12)}";
const PAGES = ${JSON.stringify(PAGES)};
let offline = false;

async function save() {
  const cache = await caches.open(CACHE);
  const parts = new Set();
  await Promise.all(PAGES.map(async (page) => {
    const res = await fetch(page, { cache: "no-cache" });
    if (!res.ok) throw new Error(page + " " + res.status);
    const html = await res.clone().text();
    await cache.put(page, res);
    for (const [url] of html.matchAll(/\\/_next\\/static\\/[^"'\\\\\\s)<]+/g)) parts.add(url);
  }));
  await Promise.all([...parts].map(async (url) => {
    const res = await fetch(url);
    if (res.ok) await cache.put(url, res);
  }));
}

async function clean() {
  const old = (await caches.keys()).filter((k) => k.startsWith(PREFIX) && k !== CACHE);
  await Promise.all(old.map((k) => caches.delete(k)));
  // Navigacija ne čaka, da se ta skripta zbudi.
  await registration.navigationPreload?.enable();
  await clients.claim();
}

async function open(event) {
  try {
    const res = (await event.preloadResponse) || (await fetch(event.request));
    offline = false;
    return res;
  } catch {
    offline = true;
    const { pathname, search, hash } = new URL(event.request.url);
    if (PAGES.includes(pathname)) return (await caches.match(pathname, { ignoreVary: true })) || Response.error();
    const page = PAGES.find((p) => pathname.split("/")[1] === p.split("/")[1]) || PAGES[0];
    return Response.redirect(page + "#" + encodeURIComponent(pathname + search + hash));
  }
}

addEventListener("install", (e) => { skipWaiting(); e.waitUntil(save()); });
addEventListener("activate", (e) => e.waitUntil(clean()));
addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (e.request.mode === "navigate") e.respondWith(open(e));
  else if ((offline || !navigator.onLine) && new URL(e.request.url).pathname.startsWith("/_next/static/"))
    e.respondWith(caches.match(e.request, { ignoreVary: true }).then((hit) => hit || fetch(e.request)));
});
`;

export const GET = () =>
  new Response(script, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-cache" } });
