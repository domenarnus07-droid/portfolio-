// © 2026 Domen Arnuš. Vse pravice pridržane.
// Preprosta omejitev v pomnilniku (velja za posamezno instanco strežnika).
export function createRateLimit(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  return function limited(request: Request): boolean {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip") ||
      "neznano";
    const now = Date.now();
    // Počisti stare naslove, da seznam ne raste v nedogled.
    if (hits.size > 1000) {
      hits.forEach((times, key) => {
        if (now - times[times.length - 1] > windowMs) hits.delete(key);
      });
    }
    const recent = (hits.get(ip) || []).filter((time) => now - time < windowMs);
    recent.push(now);
    hits.set(ip, recent);
    return recent.length > max;
  };
}
