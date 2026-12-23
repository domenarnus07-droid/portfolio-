// © 2026 Domen Arnuš. Vse pravice pridržane.
// Povpraševanje s tremi kliki: dovoljene izbire. Besedila so v slovarju pod contact.brief.
export const BRIEF = {
  what: ["stran", "trgovina", "vzdrzevanje", "drugo"],
  when: ["takoj", "mesec", "kasneje"],
  site: ["ne", "da"],
} as const;

export type BriefKey = keyof typeof BRIEF;
export type Brief = { [K in BriefKey]?: (typeof BRIEF)[K][number] };
export const BRIEF_KEYS = Object.keys(BRIEF) as BriefKey[];

// Strežnik ne zaupa brskalniku: obdrži samo izbire s seznama.
export function readBrief(value: unknown): Brief {
  const input = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return Object.fromEntries(
    BRIEF_KEYS.filter((k) => (BRIEF[k] as readonly unknown[]).includes(input[k])).map((k) => [k, input[k]])
  );
}
