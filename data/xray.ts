// © 2026 Domen Arnuš. Vse pravice pridržane.
// Kratki izseki prave kode projektov za rentgen (components/XRay.tsx), kakršno
// dobi vsak obiskovalec v brskalniku. Po vrsti: vrh, sredina in dno posnetka.
import type { ProjectId } from "./projects";

export const xray: Record<ProjectId, string[]> = {
  "elektro-novateh": [
    `#header {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 1000;
  padding: 1.1rem 0;`,
    `<!-- ===== ELEKTRIKA ===== -->
<g class="hz-elec">
  <!-- razdelilna omarica -->
  <g transform="translate(4 0)">`,
    `.hero-stats {
  display: flex;
  gap: 2rem;
  flex-wrap: wrap;`,
  ],
  "domen-core": [
    `.nav-actions{
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: nowrap;
}`,
    `const stockLabel = stock <= 0
  ? 'Razprodano'
  : stock <= 2
    ? \`Samo še \${stock} kosa\``,
    `.page-shop .product-image-link{
  display: block;
  overflow: hidden;
  border-radius: 14px;
}`,
  ],
  studyos: [
    `.nav-element {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 10px;`,
    `.stat-kartica {
  background: var(--ozadje1);
  border: 1.5px solid var(--rob);
  border-radius: 16px;
  padding: 22px 20px 18px;`,
    `function onDrop(kolId) {
  if (!vleceni) return
  onPremakni(vleceni, kolId)
  setNadKolono(null)
  setVleceni(null)
}`,
  ],
  "qr-generator": [
    `.glava {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
}`,
    `function mreza(besedilo) {
  const q = qrcode(0, "H");
  q.addData(besedilo);
  q.make();
  const n = q.getModuleCount();`,
    `.tablica {
  position: absolute;
  left: 33.75%; top: 6%;
  width: 32.5%; height: 88%;
}`,
  ],
};
