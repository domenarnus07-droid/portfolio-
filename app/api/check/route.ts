// © 2026 Domen Arnuš. Vse pravice pridržane.
// "Preveri svojo stran": enkrat odpre vpisani naslov in vrne oceno. Nič se ne shrani.
import { NextResponse } from "next/server";
import { Refused, readRequest } from "@/lib/guard";
import { fetchPage, plainRedirect, publicUrl } from "@/lib/publicFetch";
import { createRateLimit } from "@/lib/rateLimit";
import { FAST, inspect, type Report } from "@/lib/siteCheck";

export const maxDuration = 30;
const ASLEEP = [502, 503, 504];
const limited = createRateLimit(10, 10 * 60 * 1000);

export async function POST(request: Request) {
  try {
    const { address } = await readRequest(request);
    if (limited(request)) throw new Refused(429);
    const start = typeof address === "string" ? publicUrl(address) : null;
    if (!start) throw new Refused(400);

    let page = await fetchPage(start);
    // Brezplačno gostovane strani spijo in prvi odgovor je napaka, zato poskusimo še enkrat.
    if (ASLEEP.includes(page.status)) {
      await new Promise((r) => setTimeout(r, 4000));
      page = await fetchPage(start);
    }
    // Prva povezava je lahko počasna zaradi nas, zato velja boljši od dveh časov.
    if (page.status < 400 && page.ms > FAST) page.ms = Math.min(page.ms, (await fetchPage(start).catch(() => page)).ms);
    if (page.status >= 400) throw new Refused(ASLEEP.includes(page.status) ? 503 : 502);
    const report: Report = {
      host: page.url.hostname,
      checks: inspect({ ...page, https: page.url.protocol === "https:", redirect: await plainRedirect(page.url.hostname) }),
    };
    return NextResponse.json(report);
  } catch (error) {
    // Napaka povezave je enaka za vse naslove, da ne izda, kaj je v kakšnem omrežju.
    return NextResponse.json({}, { status: error instanceof Refused ? error.status : 502 });
  }
}
