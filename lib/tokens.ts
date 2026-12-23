// © 2026 Domen Arnuš. Vse pravice pridržane.
// Preprosto barvanje sintakse za ozadje na vrhu in rentgen projektov.
const TOKEN =
  /(\/\/.*|\/\*.*?\*\/|<!--.*?-->)|("[^"]*"|'[^']*'|`[^`]*`)|\b(import|from|export|function|const|let|return|if|else|new|for|of|typeof|type|async|await|true|false|null)\b|([A-Za-z_]\w*(?=\()|^\s*[\w-]+(?=:\s))/g;

export type Token = { text: string; color: "--tok-var" | "--tok-cmt" | "--tok-str" | "--tok-key" | "--tok-fn" };

export function tokens(line: string): Token[] {
  const out: Token[] = [];
  let at = 0;
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > at) out.push({ text: line.slice(at, m.index), color: "--tok-var" });
    out.push({ text: m[0], color: m[1] ? "--tok-cmt" : m[2] ? "--tok-str" : m[3] ? "--tok-key" : "--tok-fn" });
    at = m.index + m[0].length;
  }
  if (at < line.length) out.push({ text: line.slice(at), color: "--tok-var" });
  return out;
}
