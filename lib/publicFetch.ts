// © 2026 Domen Arnuš. Vse pravice pridržane.
// Odpre naslov, ki ga vpiše obiskovalec. Strežnik ne sme postati vrata v zasebna
// omrežja, zato se vsak IP preveri tik pred povezavo, tudi po vsaki preusmeritvi.
import { lookup } from "node:dns";
import { get as getHttp, type IncomingHttpHeaders, type IncomingMessage } from "node:http";
import { get as getHttps } from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";
import { brotliDecompressSync, constants, gunzipSync, inflateSync } from "node:zlib";

const MAX_HOPS = 5;
const MAX_BODY = 1_500_000;
const MAX_TEXT = 6_000_000;
const TIMEOUT = 9000;

const closed = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3],
] as const) closed.addSubnet(net, bits, "ipv4");
// Pri IPv6 je javen samo prostor 2000::/3, v njem pa so zaprti predori in primeri.
const open6 = new BlockList();
open6.addSubnet("2000::", 3, "ipv6");
for (const [net, bits] of [["2001::", 32], ["2001:db8::", 32], ["2002::", 16]] as const) closed.addSubnet(net, bits, "ipv6");

export function isPublicIp(ip: string) {
  const version = isIP(ip);
  if (version === 4) return !closed.check(ip, "ipv4");
  return version === 6 && open6.check(ip, "ipv6") && !closed.check(ip, "ipv6");
}

// "primer.si" dopolni v https://primer.si; vrne null, če to ni naslov javne strani.
export function publicUrl(input: string): URL | null {
  const text = input.trim();
  if (!text || text.length > 300) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    const host = url.hostname.replace(/\.$/, "");
    const ok = /^https?:$/.test(url.protocol) && !url.port && !url.username && !url.password &&
      /\.[a-z][a-z\d-]+$/i.test(host) && !isIP(host);
    return ok ? url : null;
  } catch {
    return null;
  }
}

const safeLookup: LookupFunction = (host, options, done) => {
  lookup(host, { all: true }, (error, found) => {
    const bad = error ?? (found.length && found.every((a) => isPublicIp(a.address)) ? null : new Error("Naslov ni javen."));
    if (bad) return done(bad, "", 0);
    if (options.all) return done(null, found);
    done(null, found[0].address, found[0].family);
  });
};

function open(url: URL, signal: AbortSignal): Promise<IncomingMessage> {
  return new Promise((resolve, reject) => {
    const get = url.protocol === "https:" ? getHttps : getHttp;
    get(url, {
      agent: false, lookup: safeLookup, signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; SiteCheck/1.0)", Accept: "text/html,*/*;q=0.5", "Accept-Encoding": "gzip, br" },
    }, resolve).on("error", reject);
  });
}

async function read(res: IncomingMessage) {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of res) {
    chunks.push(chunk);
    size += chunk.length;
    if (size > MAX_BODY) break;
  }
  return Buffer.concat(chunks);
}

function unpack(body: Buffer, encoding = "") {
  const limit = { maxOutputLength: MAX_TEXT };
  if (encoding === "br") return brotliDecompressSync(body, { ...limit, finishFlush: constants.BROTLI_OPERATION_FLUSH });
  const partly = { ...limit, finishFlush: constants.Z_SYNC_FLUSH };
  if (/gzip/.test(encoding)) return gunzipSync(body, partly);
  return encoding === "deflate" ? inflateSync(body, partly) : body;
}

export type Page = { url: URL; status: number; headers: IncomingHttpHeaders; html: string; ms: number };

export async function fetchPage(start: URL): Promise<Page> {
  const signal = AbortSignal.timeout(TIMEOUT);
  let url = start;
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    const began = performance.now();
    const res = await open(url, signal);
    const ms = Math.round(performance.now() - began);
    const status = res.statusCode ?? 0;
    if (status >= 300 && status < 400 && res.headers.location) {
      res.destroy();
      const next = publicUrl(new URL(res.headers.location, url).href);
      if (!next) throw new Error("Preusmeritev na nedovoljen naslov.");
      url = next;
      continue;
    }
    const body = await read(res);
    return { url, status, headers: res.headers, html: unpack(body, res.headers["content-encoding"]).toString("utf8"), ms };
  }
  throw new Error("Preveč preusmeritev.");
}

// Kam pelje naslov brez zaklepa; null, če se strežnik nanj ne odzove.
export async function plainRedirect(host: string): Promise<string | null> {
  try {
    const res = await open(new URL(`http://${host}/`), AbortSignal.timeout(5000));
    res.destroy();
    return (res.statusCode ?? 0) >= 300 && (res.statusCode ?? 0) < 400 ? res.headers.location ?? "" : "";
  } catch {
    return null;
  }
}
