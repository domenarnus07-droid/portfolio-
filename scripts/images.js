// © 2026 Domen Arnuš. Vse pravice pridržane.
// Pripravi manjše različice posnetkov v public/projects (npm run images).
// Poženi po vsaki dodani ali zamenjani sliki. Brskalnik nato sam izbere pravo
// velikost (components/Img.tsx), strežnik pa slik ne obdeluje med obiskom.
const { readdirSync, rmSync } = require("fs");
const { join } = require("path");
const sharp = require("sharp");
const { imageWidths } = require("../lib/imageWidths");

const root = join(__dirname, "../public/projects");
const RESIZED = /-\d+\.webp$/;

async function main() {
  let bytes = 0;
  for (const project of readdirSync(root)) {
    const dir = join(root, project);
    const files = readdirSync(dir).filter((f) => f.endsWith(".webp"));
    files.filter((f) => RESIZED.test(f)).forEach((f) => rmSync(join(dir, f)));
    for (const file of files.filter((f) => !RESIZED.test(f))) {
      const source = join(dir, file);
      const kind = file === "telefon.webp" ? "phone" : file === "dolga.webp" ? "long" : "wide";
      for (const width of imageWidths[kind]) {
        const out = await sharp(source).resize({ width }).webp({ quality: 76, effort: 6 }).toFile(source.replace(".webp", `-${width}.webp`));
        bytes += out.size;
      }
    }
  }
  console.log(`Slike so pripravljene (${Math.round(bytes / 1024)} KB).`);
}

main();
