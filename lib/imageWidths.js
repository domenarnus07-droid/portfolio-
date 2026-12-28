// © 2026 Domen Arnuš. Vse pravice pridržane.
// Širine, v katerih so pripravljene slike. Rabita jih scripts/images.js in Img.tsx.
exports.imageWidths = {
  wide: [640, 960, 1280, 1600, 1920, 2560], // posnetek na računalniku
  phone: [256, 384, 512, 768],
  long: [640, 960, 1280], // dolg posnetek cele strani
};
// Ena slika WebP za starejše brskalnike, ki ne znajo AVIF.
exports.fallbackWidth = { wide: 1280, phone: 512, long: 960 };
// Slika čez vso širino strani: brez robov in brez menija ob strani (.container-px, --side).
exports.pageSizes = "(min-width: 1280px) calc(92vw - 15rem), 92vw";
