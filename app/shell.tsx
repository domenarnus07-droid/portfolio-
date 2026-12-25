// © 2026 Domen Arnuš. Vse pravice pridržane.
// Ogrodje vseh strani: pisave, stranski stolpec, noga. Uporabljata ga app/[lang]/layout.tsx
// in stran 404 (app/global-not-found.tsx).
import type { Viewport } from "next";
import localFont from "next/font/local";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Sidebar } from "@/components/Sidebar";
import { PageEffects } from "@/components/PageEffects";
import { SkipLink } from "@/components/SkipLink";
import { I18nProvider } from "@/components/I18nProvider";
import { dicts } from "@/lib/dict";
import type { Lang } from "@/lib/langs";
import "./globals.css";

// Mona Sans (GitHub), skrajšana na znake in debeline, ki jih stran rabi.
const sans = localFont({
  src: "./fonts/sans.woff2",
  weight: "400 700",
  variable: "--font-sans",
  declarations: [{ prop: "font-stretch", value: "100% 118%" }],
});
// IBM Plex Mono za kodo, imena datotek in terminal, skrajšana enako.
const mono = localFont({ src: "./fonts/mono.woff2", weight: "400", variable: "--font-mono", adjustFontFallback: false });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0e16" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

// Teče pred izrisom: kdor je na slovenskem naslovu in je prej izbral drug jezik, gre na
// svojega. Nato označi, da JavaScript deluje, do konca nalaganja preskoči postavitev
// delov pod vrhom (.opening) in zadrži pisalo pri logotipu (.pen-waits), vrne izbrano temo in barvo in sproži
// gradnjo strani (.building, 3 s). Ta teče ob vsakem odprtju ali osvežitvi prve
// strani in samo, če gibanje ni omejeno. Klik, tipka ali drsenje jo takoj zaključi.
const boot = `(function(){var d=document.documentElement,c=d.classList,p=location.pathname;try{var l=localStorage.getItem('dc-lang');if(/^(en|hr|de)$/.test(l)&&!/^\\/(en|hr|de)(\\/|$)/.test(p)){d.style.visibility='hidden';location.replace('/'+l+(p==='/'?'':p)+location.search+location.hash);return}}catch(e){}c.add('js','pen-waits');(function(f){addEventListener('load',function(){setTimeout(f)});setTimeout(f,2000)})(function(){c.remove('pen-waits')});try{if(localStorage.getItem('theme')==='light')c.remove('dark')}catch(e){}if(!location.hash){c.add('opening');addEventListener('load',function(){setTimeout(function(){c.remove('opening')})})}try{var a=localStorage.getItem('dc-accent');if(a)d.dataset.accent=a}catch(e){}var v=performance.getEntriesByType('navigation')[0];if(/^\\/(en|hr|de)?$/.test(p)&&(!location.hash||v&&v.type==='reload')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){c.add('building');var n=['pointerdown','keydown','wheel','touchmove'],f=function(){c.remove('building');n.forEach(function(x){removeEventListener(x,f)})};n.forEach(function(x){addEventListener(x,f,{passive:true})});setTimeout(f,3100)}})()`;

export function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`dark ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body id="top">
        <script dangerouslySetInnerHTML={{ __html: boot }} />
          <I18nProvider lang={lang} dict={dicts[lang]}>
            <SkipLink />
            <Navbar />
            <Sidebar />
            <div className="shell">
              <main id="main">{children}</main>
              <Footer />
            </div>
            <PageEffects />
          </I18nProvider>
      </body>
    </html>
  );
}
