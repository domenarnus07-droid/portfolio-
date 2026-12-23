// © 2026 Domen Arnuš. Vse pravice pridržane.
// "Preveri svojo stran": enkrat odpre vpisani naslov in vrne oceno. Nič se ne shrani.
import { NextResponse } from "next/server";
import { Refused, readRequest } from "@/lib/guard";
import { fetchPage, plainRedirect, publicUrl } from "@/lib/publicFetch";
import { createRateLimit } from "@/lib/rateLimit";
import { inspect, type Report } from "@/lib/siteCheck";

export const maxDuration = 20;
const limited = createRateLimit(10, 10 * 60 * 1000);

export async function POST(request: Request) {
  try {
    const { address } = await readRequest(request);
    if (limited(request)) throw new Refused(429);
    const start = typeof address === "string" ? publicUrl(address) : null;
    if (!start) throw new Refused(400);

    const page = await fetchPage(start);
    if (page.status >= 400) throw new Refused(502);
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
