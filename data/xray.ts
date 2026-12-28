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
    `.app-nav-right, .nav-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}`,
    `.skatla-telo {
  --sir: 78cqw;
  --vis: 27cqw;
  --glo: 40cqw;
  position: absolute;
  left: 50%;`,
    `const mojaStevilka = {
  get() {
    return localStorage
      .getItem(KLJUC_STEVILKE) || '';
  },`,
  ],
  studyos: [
    `.glava-vrsta {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: var(--glava);`,
    `const roki = useMemo(() => [
  ...naloge.filter(n => n.rok),
  ...izpiti.filter(i => i.datum),
].filter(r => r.n <= 14)
  .sort((a, b) => a.n - b.n))`,
    `treba: meja => ostane
  ? Math.max(0, (meja - zbrano)
      / ostane * 100)
  : meja <= zbrano ? 0 : Infinity`,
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
