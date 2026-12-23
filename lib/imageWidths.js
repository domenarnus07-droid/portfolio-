// © 2026 Domen Arnuš. Vse pravice pridržane.
// Širine, v katerih so pripravljene slike. Rabita jih scripts/images.js in Img.tsx.
exports.imageWidths = {
  wide: [640, 960, 1280, 1600, 1920, 2560], // posnetek na računalniku
  phone: [256, 384, 512, 768],
  long: [640, 960, 1280], // dolg posnetek cele strani
};
// Ena slika WebP za starejše brskalnike, ki ne znajo AVIF.
exports.fallbackWidth = { wide: 1280, phone: 512, long: 960 };
