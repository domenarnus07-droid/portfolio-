// © 2026 Domen Arnuš. Vse pravice pridržane.
// Zaščita obeh API-jev: zahteva mora priti s te strani, kot JSON in v mejah velikosti.
const MAX_BODY = 32_000;

// Brskalnik pri vsaki zahtevi POST pošlje "Origin", ki ga tuja stran ne more ponarediti.
function fromThisSite(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return Boolean(origin) && new URL(origin!).host === host;
  } catch {
    return false;
  }
}

export class Refused extends Error {
  constructor(readonly status: number) {
    super(`Zavrnjeno: ${status}`);
  }
}

export async function readRequest(request: Request, max = MAX_BODY): Promise<Record<string, unknown>> {
  if (!fromThisSite(request)) throw new Refused(403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new Refused(415);
  if (Number(request.headers.get("content-length")) > max) throw new Refused(413);
  const body = await request.text();
  if (body.length > max) throw new Refused(413);
  try {
    const data: unknown = JSON.parse(body);
    if (data && typeof data === "object" && !Array.isArray(data)) return data as Record<string, unknown>;
  } catch {}
  throw new Refused(400);
}
