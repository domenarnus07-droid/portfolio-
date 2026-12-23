// © 2026 Domen Arnuš. Vse pravice pridržane.
// Ikone strani: "npm run icons" iz spodnjega znaka naredi app/favicon.ico in app/apple-icon.png.
const { writeFileSync } = require("fs");
const { join } = require("path");
const sharp = require("sharp");

const BLUE = "#6eacfc", INK = "#0b0e16";
// Pri 16 pikah so črte debelejše, da ostanejo berljive.
const mark = (stroke) => `
  <path fill="${BLUE}" d="M9 4h21c18 0 30 11 30 28S48 60 30 60H9a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z"/>
  <g fill="none" stroke="${INK}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"><path d="m16 20 12 12-12 12"/><path d="M34 44h12"/></g>`;
const svg = (content) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="1024" height="1024">${content}</svg>`);
const png = (content, size) => sharp(svg(content)).resize(size, size, { kernel: "lanczos3" }).png().toBuffer();

// ICO je glava, seznam slik in nato slike PNG ena za drugo.
function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + i * 16;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((x) => x.data)]);
}

async function main() {
  const app = join(__dirname, "..", "app");
  const images = await Promise.all([[16, 8.5], [32, 7], [48, 6.5]].map(async ([size, stroke]) => ({ size, data: await png(mark(stroke), size) })));
  writeFileSync(join(app, "favicon.ico"), ico(images));
  // Telefon ikono zaokroži sam, zato je tam znak na temni ploščici.
  writeFileSync(join(app, "apple-icon.png"), await png(`<rect width="64" height="64" fill="${INK}"/><g transform="translate(13 13) scale(0.6)">${mark(6.5)}</g>`, 180));
}
main();
