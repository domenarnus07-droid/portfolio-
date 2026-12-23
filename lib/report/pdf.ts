// © 2026 Domen Arnuš. Vse pravice pridržane.
// Majhen pisec PDF: besedilo z lastnima pisavama, oblike in povezave na eni strani A4.
// Enota je točka (1/72 palca), y teče od zgoraj navzdol. Knjižnica bi bila desetkrat večja.
export const A4 = { w: 595, h: 842 };
type Font = { bytes: Uint8Array; units: number; ascent: number; descent: number; glyph: Map<number, number>; widths: number[] };

// Iz datoteke TTF prebere, kateri znak je v pisavi kje in kako širok je.
export function readFont(buffer: ArrayBuffer): Font {
  const v = new DataView(buffer);
  const table = (name: string) => {
    for (let i = 0, p = 12; i < v.getUint16(4); i++, p += 16)
      if (String.fromCharCode(...new Uint8Array(buffer, p, 4)) === name) return v.getUint32(p + 8);
    throw new Error(`Pisava nima tabele ${name}`);
  };
  const [head, hhea, hmtx, cmap] = ["head", "hhea", "hmtx", "cmap"].map(table);
  const count = v.getUint16(hhea + 34);
  const widths = Array.from({ length: count }, (_, i) => v.getUint16(hmtx + i * 4));
  const glyph = new Map<number, number>();
  const sub = cmap + v.getUint32(cmap + 8); // edina oblika v teh dveh datotekah je 4
  const segments = v.getUint16(sub + 6) / 2;
  for (let s = 0; s < segments; s++) {
    const at = (block: number) => sub + 14 + block * segments * 2 + s * 2 + (block ? 2 : 0);
    const [end, start, delta, range] = [0, 1, 2, 3].map((b) => v.getUint16(at(b)));
    for (let c = start; c <= end && c < 0xffff; c++) {
      const id = range ? v.getUint16(at(3) + range + (c - start) * 2) : c;
      if (id) glyph.set(c, (id + delta) & 0xffff);
    }
  }
  return { bytes: new Uint8Array(buffer), units: v.getUint16(head + 18), ascent: v.getInt16(hhea + 4), descent: v.getInt16(hhea + 6), glyph, widths };
}

const n = (x: number) => String(Math.round(x * 100) / 100);
const hex = (x: number) => x.toString(16).padStart(4, "0");
const color = (c: string) => [1, 3, 5].map((i) => n(parseInt(c.slice(i, i + 2), 16) / 255)).join(" ");

export type Weight = 0 | 1; // navadna, krepka
export class Page {
  private ops: string[] = [];
  private links: string[] = [];
  constructor(private fonts: [Font, Font]) {}

  private ids(text: string, weight: Weight) {
    const { glyph } = this.fonts[weight];
    return [...text].map((c) => glyph.get(c.codePointAt(0)!) ?? glyph.get(63)!); // neznan znak je "?"
  }
  width(text: string, size: number, weight: Weight = 0) {
    const { widths, units } = this.fonts[weight];
    return (this.ids(text, weight).reduce((sum, id) => sum + (widths[id] ?? widths[widths.length - 1]), 0) * size) / units;
  }
  // y je osnovna črta besedila.
  text(text: string, x: number, y: number, size: number, fill: string, weight: Weight = 0, align = 0) {
    const left = x - this.width(text, size, weight) * align;
    this.ops.push(`BT ${color(fill)} rg /F${weight} ${n(size)} Tf ${n(left)} ${n(A4.h - y)} Td <${this.ids(text, weight).map(hex).join("")}> Tj ET`);
  }
  wrap(text: string, size: number, width: number, weight: Weight = 0) {
    const lines = [""];
    for (const word of text.split(" ")) {
      const line = lines[lines.length - 1];
      const longer = line ? `${line} ${word}` : word;
      if (line && this.width(longer, size, weight) > width) lines.push(word);
      else lines[lines.length - 1] = longer;
    }
    // Zadnja beseda ne ostane sama v svoji vrstici.
    const [before, last] = lines.slice(-2);
    if (last && !last.includes(" ")) {
      const cut = before.lastIndexOf(" ");
      lines.splice(-2, 2, before.slice(0, cut), `${before.slice(cut + 1)} ${last}`);
    }
    return lines;
  }
  rect(x: number, y: number, w: number, h: number, fill: string) {
    this.ops.push(`${color(fill)} rg ${n(x)} ${n(A4.h - y - h)} ${n(w)} ${n(h)} re f`);
  }
  path(points: [number, number][], stroke: string, width: number) {
    this.ops.push(`${color(stroke)} RG ${n(width)} w 1 J 1 j ${points.map(([x, y], i) => `${n(x)} ${n(A4.h - y)} ${i ? "l" : "m"}`).join(" ")} S`);
  }
  // Krožni lok v stopinjah, 0 je zgoraj, v smeri urinega kazalca.
  arc(cx: number, cy: number, r: number, from: number, to: number, stroke: string, width: number) {
    const steps = Math.ceil((to - from) / 3);
    this.path(Array.from({ length: steps + 1 }, (_, i) => {
      const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
      return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
    }), stroke, width);
  }
  link(x: number, y: number, w: number, h: number, url: string) {
    this.links.push(`<</Type/Annot/Subtype/Link/Rect[${n(x)} ${n(A4.h - y - h)} ${n(x + w)} ${n(A4.h - y)}]/Border[0 0 0]/A<</S/URI/URI(${url.replace(/[\\()]/g, "\\$&")})>>>>`);
  }

  file(title: string, author: string, lang: string): Blob {
    const encoder = new TextEncoder();
    const parts: Uint8Array[] = [];
    const starts: number[] = [];
    let size = 0;
    const put = (part: string | Uint8Array) => {
      const bytes = typeof part === "string" ? encoder.encode(part) : part;
      parts.push(bytes);
      size += bytes.length;
    };
    const object = (dict: string, stream?: string | Uint8Array) => {
      starts.push(size);
      put(`${starts.length} 0 obj\n`);
      if (stream === undefined) return put(`${dict}\nendobj\n`);
      const bytes = typeof stream === "string" ? encoder.encode(stream) : stream;
      put(`<<${dict}/Length ${bytes.length}>>\nstream\n`);
      put(bytes);
      put("\nendstream\nendobj\n");
    };
    const utf16 = (s: string) => `<feff${[...Array(s.length).keys()].map((i) => hex(s.charCodeAt(i))).join("")}>`;

    put("%PDF-1.7\n");
    object(`<</Type/Catalog/Pages 2 0 R/Lang(${lang})/ViewerPreferences<</DisplayDocTitle true>>>>`);
    object("<</Type/Pages/Kids[3 0 R]/Count 1>>");
    object(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${A4.w} ${A4.h}]/Contents 4 0 R/Resources<</Font<</F0 6 0 R/F1 11 0 R>>>>/Annots[${this.links.join("")}]>>`);
    object("", this.ops.join("\n"));
    object(`<</Title ${utf16(title)}/Author ${utf16(author)}>>`);
    this.fonts.forEach((f, i) => {
      const first = 6 + i * 5; // pisava zasede pet predmetov
      const name = `/Report${i ? "Bold" : "Regular"}`;
      const scale = 1000 / f.units;
      const chars = [...f.glyph].map(([code, id]) => `<${hex(id)}> <${hex(code)}>`);
      object(`<</Type/Font/Subtype/Type0/BaseFont${name}/Encoding/Identity-H/DescendantFonts[${first + 1} 0 R]/ToUnicode ${first + 4} 0 R>>`);
      object(`<</Type/Font/Subtype/CIDFontType2/BaseFont${name}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${first + 2} 0 R/CIDToGIDMap/Identity/W[0[${f.widths.map((w) => Math.round(w * scale)).join(" ")}]]>>`);
      object(`<</Type/FontDescriptor/FontName${name}/Flags 4/FontBBox[-200 -320 1400 1090]/ItalicAngle 0/Ascent ${Math.round(f.ascent * scale)}/Descent ${Math.round(f.descent * scale)}/CapHeight 730/StemV ${i ? 140 : 80}/FontFile2 ${first + 3} 0 R>>`);
      object(`/Length1 ${f.bytes.length}`, f.bytes);
      // Brez te preglednice besedila v PDF ne bi bilo mogoče iskati in kopirati.
      const blocks = Array.from({ length: Math.ceil(chars.length / 100) }, (_, b) => chars.slice(b * 100, b * 100 + 100));
      object("", `/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /U def /CMapType 2 def 1 begincodespacerange <0000> <ffff> endcodespacerange\n${blocks.map((b) => `${b.length} beginbfchar\n${b.join("\n")}\nendbfchar`).join("\n")}\nendcmap end end`);
    });
    const table = size;
    put(`xref\n0 ${starts.length + 1}\n0000000000 65535 f \n${starts.map((s) => `${String(s).padStart(10, "0")} 00000 n \n`).join("")}`);
    put(`trailer\n<</Size ${starts.length + 1}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${table}\n%%EOF`);
    return new Blob(parts as BlobPart[], { type: "application/pdf" });
  }
}
