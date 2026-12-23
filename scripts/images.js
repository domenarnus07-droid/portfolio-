// © 2026 Domen Arnuš. Vse pravice pridržane.
// Iz izvirnikov v mapi images/ pripravi vse velikosti v public/projects (npm run images).
// Za vse slike rabi nekaj minut, za eno samo: npm run images -- studyos/cover. Brskalnik nato sam izbere pravo
// velikost (components/Img.tsx), strežnik pa slik ne obdeluje med obiskom.
// AVIF 4:4:4 ohrani vsako barvno točko, zato so tudi rdeče črke na temnem ostre.
const { mkdirSync, readdirSync, rmSync } = require("fs");
const { join, parse } = require("path");
const sharp = require("sharp");
const { imageWidths, fallbackWidth } = require("../lib/imageWidths");

const from = join(__dirname, "../images");
const to = join(__dirname, "../public/projects");

async function main() {
  const only = process.argv[2] ?? "";
  if (!only) rmSync(to, { recursive: true, force: true });
  let bytes = 0;
  for (const project of readdirSync(from)) {
    mkdirSync(join(to, project), { recursive: true });
    for (const file of readdirSync(join(from, project))) {
      const { name } = parse(file);
      if (!`${project}/${name}`.startsWith(only)) continue;
      const kind = name === "telefon" ? "phone" : name === "dolga" ? "long" : "wide";
      const at = (width) => sharp(join(from, project, file)).resize({ width });
      const out = (end) => join(to, project, name + end);
      const done = await Promise.all([
        ...imageWidths[kind].map((w) => at(w).avif({ quality: 64, chromaSubsampling: "4:4:4", effort: 4 }).toFile(out(`-${w}.avif`))),
        at(fallbackWidth[kind]).webp({ quality: 84, smartSubsample: true, effort: 6 }).toFile(out(".webp")),
      ]);
      bytes += done.reduce((sum, { size }) => sum + size, 0);
    }
  }
  console.log(`Slike so pripravljene (${Math.round(bytes / 1024)} KB).`);
}

main();
