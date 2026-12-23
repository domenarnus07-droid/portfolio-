// © 2026 Domen Arnuš. Vse pravice pridržane.
// Ikone storitev, ki ob miški pokažejo, kaj storitev naredi: okno se zgradi,
// v voziček pade paket, ključ se zavrti. Gibanje je v globals.css (.ico).
import type { ReactNode } from "react";
import type { Brief } from "@/lib/brief";

type Service = NonNullable<Brief["what"]>;

const ICONS: Record<Service, ReactNode> = {
  stran: (
    <>
      <rect className="ico-draw" pathLength={1} x="3" y="4" width="18" height="16" rx="2" />
      <path className="ico-draw ico-2" pathLength={1} d="M3 9h18" />
      <path className="ico-rise ico-1" d="M7 13h4v3.5H7z" />
      <path className="ico-rise ico-2" d="M14.5 13H17" />
      <path className="ico-rise ico-3" d="M14.5 16.5H17" />
    </>
  ),
  trgovina: (
    <>
      <rect className="ico-drop" x="10.5" y="2.5" width="5" height="5" rx="0.5" />
      <g className="ico-nudge">
        <path d="M3 4h2.2l2.3 11h10.6L20.5 7.5H6" />
        <circle cx="9" cy="19.5" r="1.2" />
        <circle cx="17" cy="19.5" r="1.2" />
      </g>
    </>
  ),
  vzdrzevanje: (
    <path className="ico-turn" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  ),
  drugo: (
    <>
      <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
      <path className="ico-hop" d="M8 11h.01" />
      <path className="ico-hop ico-1" d="M12 11h.01" />
      <path className="ico-hop ico-2" d="M16 11h.01" />
    </>
  ),
};

export const ServiceIcon = ({ id }: { id: Service }) => (
  <svg className="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[id]}</svg>
);
