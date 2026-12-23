// © 2026 Domen Arnuš. Vse pravice pridržane.
// Ilustracije za "Sestavi si stran": prizor za vsako dejavnost in sličice na karticah.
// Narisane so v kodi, zato se prebarvajo z izbrano barvo in ne nalagajo slik.
// Odtenki (c0 do c5, p, w, v) so v globals.css pod "Predogled".
import type { ReactNode } from "react";
import type { Design } from "@/lib/mock";

type Kind = Design["kind"];

const Plant = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="c5" d="M0 0C-4-26-26-34-38-30c2 18 18 30 38 30ZM0 0C4-30 24-42 38-38 38-18 20-2 0 0Z" />
    <path className="c3" d="M0 0C-10-24-8-50 4-62 14-44 12-20 0 0Z" />
    <path className="p" d="M-19-2h38l-5 34h-28Z" /><path className="c2" d="M-19-2h38l-1.2 8h-35.6Z" />
  </g>
);

const SCENES: Record<Kind, ReactNode> = {
  gostilna: (
    <>
      <path className="c1" d="M0 0h400v320H0z" /><path className="c2" d="M0 282h400v38H0z" />
      {/* okno */}
      <path className="p" d="M34 220V112a66 66 0 0 1 132 0v108Z" /><path className="c2" d="M43 211v-99a57 57 0 0 1 114 0v99Z" />
      <circle className="p" cx="122" cy="104" r="15" /><path className="c3" d="M43 178c26-26 44-20 62-4 16-14 34-16 52-6v43H43Z" />
      <path className="p" d="M97 54h6v158h-6zM43 136h114v6H43z" /><path className="w" d="M26 217h148v9H26z" />
      {/* polica s steklenicami */}
      <path className="w" d="M288 142h92v7h-92z" />
      <path className="c5" d="M298 142v-32c0-6 4-7 4-13V84h8v13c0 6 4 7 4 13v32Z" /><path className="p" d="M322 142v-24h16v24z" /><path className="c4" d="M346 142v-28c0-6 4-7 4-12V90h8v12c0 5 4 6 4 12v28Z" />
      {/* luči */}
      <path className="c5" d="M233 0h3v58h-3z" />
      <path className="glow" d="M210 92h50l52 144H158Z" />
      <path className="c4" d="M202 92a32.5 34 0 0 1 65 0Z" /><path className="p" d="M224 92a10.5 9 0 0 0 21 0Z" />
      {/* miza */}
      <path className="v" d="M196 250h22v52h-22z" /><path className="v" d="M160 298h94v10h-94z" />
      <rect className="w" x="52" y="236" width="312" height="16" rx="8" />
      <path className="p" d="M78 228h108c-4 7-14 8-24 8h-60c-10 0-20-1-24-8Z" /><path className="c4" d="M90 226a42 37 0 0 1 84 0Z" /><path className="c3" d="M102 216c3-12 12-19 24-20-9 5-14 12-15 20Z" /><circle className="c5" cx="132" cy="186" r="5" />
      <path className="p" d="M222 204h40v14c0 11-8 18-18 18h-4c-10 0-18-7-18-18Z" /><path className="sp" d="M262 210h5a8 8 0 0 1 0 16h-7" /><path className="s4" d="M236 194c-5-6 5-9 0-16M248 194c-5-6 5-9 0-16" />
      <path className="p" d="M296 172h32c1 20-4 32-14 33v24h9v6h-22v-6h9v-24c-10-1-15-13-14-33Z" /><path className="c5" d="M297 183h30c-1 11-6 17-15 17s-14-6-15-17Z" />
    </>
  ),
  obrt: (
    <>
      <path className="c1" d="M0 0h400v320H0z" /><path className="c2" d="M0 286h400v34H0z" />
      {/* stena z orodjem */}
      <rect className="p" x="30" y="34" width="222" height="136" rx="8" /><rect className="c2" x="37" y="41" width="208" height="122" rx="4" />
      <path className="w" d="M66 84h10v66H66z" /><path className="c5" d="M50 66h36l8 9v11H50z" />
      <path className="p" d="m112 148 14-82h16l24 82Z" /><path className="c4" d="M120 82V56c0-4 3-6 6-6h20c4 0 6 3 6 6v20l-9 6h-6V65h-7v17Z" />
      <path className="c5" d="M186 56h12v22h-12z" /><path className="p" d="M190 78h4v44h-4z" /><path className="c4" d="M184 118h16v32c0 3-3 5-8 5s-8-2-8-5Z" />
      <path className="s5" d="M222 146V84" /><path className="c5" d="M211 58v14l6 5h10l6-5V58l-7 5v7h-8v-7Z" />
      {/* svetilka */}
      <path className="c5" d="M331 0h3v54h-3z" /><path className="glow" d="M308 88h50l34 126H274Z" /><path className="c4" d="M298 88c0-20 14-36 34-36s34 16 34 36Z" /><path className="p" d="M322 88a10 9 0 0 0 20 0Z" />
      {/* delovna miza */}
      <path className="v" d="M44 232h16v78H44zM340 232h16v78h-16z" /><path className="c4" d="M76 232h112v66H76z" /><path className="c5" d="M76 262h112v4H76z" /><path className="p" d="M118 244h28v6h-28zM118 279h28v6h-28z" /><path className="v" d="M60 284h280v9H60z" />
      <rect className="w" x="22" y="216" width="356" height="18" rx="4" />
      <path className="v" d="M46 204h138v12H46z" /><path className="w" d="M58 192h138v12H58z" /><path className="v" d="M52 180h112v12H52z" />
      {/* hiša iz lesa */}
      <path className="p" d="M262 216v-48l36-32 36 32v48Z" /><path className="c4" d="m252 172-6-8 52-46 52 46-6 8-46-40Z" /><path className="c5" d="M289 216v-26h18v26z" /><path className="c2" d="M269 180h14v14h-14zM313 180h14v14h-14z" />
      <path className="c5" d="M320 118h11v24l-11-10Z" />
    </>
  ),
  trgovina: (
    <>
      <path className="c1" d="M0 0h400v320H0z" /><path className="c2" d="M0 284h400v36H0z" />
      {/* izložba */}
      <path className="p" d="M28 70h222v196H28z" /><path className="c2" d="M38 70h202v186H38z" />
      <path className="w" d="M38 158h202v8H38zM38 248h202v8H38z" />
      <path className="c4" d="M58 158v-34h36v34z" /><path className="c5" d="M58 124h36v8H58z" /><path className="p" d="M73 124h6v34h-6z" />
      <path className="p" d="M118 158c-12-10-12-22-3-30v-10h18v10c9 8 9 20-3 30Z" /><path className="s5" d="M124 118c0-10-8-14-12-14M124 118c0-12 7-18 13-18" /><circle className="c4" cx="110" cy="103" r="5" /><circle className="c5" cx="139" cy="99" r="5" />
      <path className="c5" d="M162 146h52v12h-52z" /><path className="p" d="M166 135h44v11h-44z" /><path className="c4" d="M162 124h46v11h-46z" />
      <path className="c5" d="M60 248c0-20 4-28 12-28s8 8 18 14c9 5 20 4 20 14Z" /><path className="p" d="M60 243h50v5H60z" />
      <path className="p" d="M134 248v-6h28v6zM146 242v-22h4v22z" /><path className="c4" d="M130 222l8-24h20l8 24Z" />
      <path className="c3" d="M184 248v-38h32v38z" /><path className="p" d="M190 220h20v14h-20z" />
      {/* vrata */}
      <path className="p" d="M274 84h96v200h-96z" /><path className="c4" d="M282 92h80v192h-80z" /><path className="c2" d="M292 104h60v104h-60z" /><path className="p" d="M346 222h6v26h-6z" /><path className="p" d="M306 138h32v22h-32z" /><path className="s5" d="m312 138 10-14 10 14M313 147h18M313 153h11" />
      {/* tenda */}
      <path className="p" d="M14 26h372v40H14z" /><path className="c4" d="M14 26h46.5v40H14zM107 26h46.5v40H107zM200 26h46.5v40H200zM293 26h46.5v40H293z" />
      <path className="p" d="M60.5 66H107a23.25 17 0 0 1-46.5 0ZM153.5 66H200a23.25 17 0 0 1-46.5 0ZM246.5 66H293a23.25 17 0 0 1-46.5 0ZM339.5 66H386a23.25 17 0 0 1-46.5 0Z" />
      <path className="c5" d="M14 66h46.5a23.25 17 0 0 1-46.5 0ZM107 66h46.5a23.25 17 0 0 1-46.5 0ZM200 66h46.5a23.25 17 0 0 1-46.5 0ZM293 66h46.5a23.25 17 0 0 1-46.5 0Z" />
      <Plant x={262} y={272} s={0.9} />
    </>
  ),
  salon: (
    <>
      <path className="c1" d="M0 0h400v320H0z" /><path className="c2" d="M0 284h400v36H0z" />
      {/* ogledalo */}
      <circle className="c4" cx="148" cy="118" r="78" /><circle className="p" cx="148" cy="118" r="70" /><circle className="c2" cx="148" cy="118" r="65" />
      <path className="glow" d="M111 171 187 67l13 13-74 100ZM98 158l71-97 6 3-73 100Z" />
      <path className="c5" d="M48 88h4v22h-4zM244 88h4v22h-4z" /><circle className="p" cx="50" cy="79" r="12" /><circle className="p" cx="246" cy="79" r="12" />
      {/* polica */}
      <rect className="w" x="28" y="222" width="236" height="15" rx="4" /><path className="v" d="M44 237h10v70H44zM238 237h10v70h-10z" /><path className="c4" d="M66 237h160v34H66z" /><path className="p" d="M132 251h28v6h-28z" />
      <path className="c5" d="M56 222v-34h22v34zM62 188v-10h10v10z" /><path className="p" d="M56 198h22v12H56z" />
      <path className="p" d="M88 222v-24h18v24z" /><path className="c4" d="M88 192h18v8H88z" />
      <path className="c4" d="M196 222v-30h36v30z" /><path className="s5" d="M203 192v-22M212 192v-30M222 192v-20" /><path className="p" d="M196 200h36v5h-36z" />
      <Plant x={156} y={190} s={0.8} />
      {/* stol */}
      <g transform="translate(-14)">
        <path className="c5" d="M322 246h12v48h-12z" /><rect className="c5" x="292" y="292" width="72" height="10" rx="5" />
        <rect className="c4" x="290" y="116" width="78" height="106" rx="20" /><rect className="c3" x="304" y="130" width="50" height="74" rx="12" /><rect className="c5" x="306" y="92" width="46" height="20" rx="10" /><path className="c5" d="M324 108h10v12h-10z" />
        <rect className="c4" x="278" y="216" width="102" height="30" rx="14" /><path className="p" d="M272 184h26v9h-26zM360 184h26v9h-26z" /><path className="c5" d="M276 193h8v32h-8zM374 193h8v32h-8z" />
      </g>
    </>
  ),
};

// Sličice na karticah, po vrsti kot v slovarju.
const THUMBS: Record<Kind, ReactNode[]> = {
  gostilna: [
    <><circle className="p" cx="40" cy="40" r="25" /><circle className="c2" cx="40" cy="40" r="18" /><path className="c4" d="M28 42c0-9 7-14 13-13s12 6 10 14-9 9-14 8-9-4-9-9Z" /><path className="c5" d="M36 34c5-3 11 0 11 6-5 1-10-1-11-6Z" /><path className="s5" d="M8 22v36M72 22v36" /></>,
    <><path className="p" d="M12 60h56v6H12z" /><path className="w" d="M18 40 62 28v32H18Z" /><path className="c4" d="m18 40 38-18c4 0 6 3 6 6v6L18 46Z" /><path className="p" d="M18 50h44v4H18z" /><circle className="c5" cx="46" cy="19" r="6" /></>,
    <><path className="p" d="M14 20h24c1 16-3 25-10 26v14h7v5H17v-5h7V46c-7-1-11-10-10-26Z" /><path className="c4" d="M15 29h22c-1 8-4 13-11 13s-10-5-11-13Z" /><path className="c5" d="M50 65V38c0-6 4-7 4-13V12h9v13c0 6 4 7 4 13v27Z" /><path className="p" d="M50 44h17v11H50z" /></>,
  ],
  obrt: [
    <><path className="c2" d="M-80 62h240v18H-80z" /><path className="p" d="M18 64V38l22-18 22 18v26Z" /><path className="c4" d="m12 42-4-6 32-26 32 26-4 6-28-23Z" /><path className="c5" d="M34 64V46h12v18z" /></>,
    <><path className="c3" d="M-80 0h124v52H-80z" /><rect className="p" x="18" y="16" width="46" height="18" rx="4" /><rect className="c4" x="18" y="16" width="46" height="9" rx="4" /><path className="s5" d="M64 25h7v14H44v8" /><path className="w" d="M40 46h8v24h-8z" /></>,
    <><path className="w" d="m20 66 32-34 7 7-32 34c-5 3-10-2-7-7Z" /><path className="c5" d="m42 22 12-10c8 0 14 4 18 10l-6 4 4 5-10 10Z" /><path className="c4" d="M12 14h10v10H12zM56 56h12v12H56z" /></>,
  ],
  trgovina: [
    <><path className="c4" d="M16 28h48l5 42H11Z" /><path className="s5" d="M29 36V24a11 11 0 0 1 22 0v12" /><path className="p" d="M27 48h26v8H27z" /></>,
    <><path className="p" d="M22 64c0-6 0-34 4-34h28c4 0 4 28 4 34Z" /><path className="c4" d="M22 42h36v10H22z" /><path className="c5" d="M34 30V18h12v12z" /><path className="c3" d="M31 12h18v7H31z" /></>,
    <><path className="c4" d="M14 38h52v30H14z" /><path className="c5" d="M10 28h60v12H10z" /><path className="p" d="M35 28h10v40H35z" /><path className="s4" d="M40 27c-14 0-18-14-8-14 6 0 8 8 8 14 0-6 2-14 8-14 10 0 6 14-8 14Z" /></>,
  ],
  salon: [
    <><path className="p" d="m22 10 22 38-6 4L18 16ZM58 10 36 48l6 4 20-36Z" /><circle className="s5" cx="29" cy="59" r="8" /><circle className="s5" cx="51" cy="59" r="8" /></>,
    <><path className="p" d="M10 44h46c0 14-9 24-23 24S10 58 10 44Z" /><path className="c4" d="M15 48h36c-2 9-8 15-18 15s-16-6-18-15Z" /><path className="w" d="m46 46 18-32 6 3-17 32Z" /><path className="c5" d="M60 8h14v14H58Z" /></>,
    <><path className="c4" d="M20 66V34h22v32z" /><path className="c5" d="M26 34V22h18v6H34v6z" /><path className="p" d="M20 44h22v12H20z" /><path className="c5" d="M52 66c-6-14 0-26 14-30 4 14-2 26-14 30Z" /></>,
  ],
};

const draw = (kind: Kind, box: string, art: ReactNode, fit = "slice") => <svg key={kind} viewBox={box} preserveAspectRatio={`xMidYMid ${fit}`} aria-hidden="true">{art}</svg>;
export const Scene = ({ kind }: { kind: Kind }) => draw(kind, "0 0 400 320", SCENES[kind]);
export const Thumb = ({ kind, i }: { kind: Kind; i: number }) => draw(kind, "0 0 80 80", THUMBS[kind][i], "meet");
