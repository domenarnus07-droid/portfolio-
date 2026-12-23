// © 2026 Domen Arnuš. Vse pravice pridržane.
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Sidebar } from "@/components/Sidebar";
import { PageEffects } from "@/components/PageEffects";
import { SkipLink } from "@/components/SkipLink";
import { I18nProvider } from "@/components/I18nProvider";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";

// Mona Sans (GitHub), skrajšana na znake in debeline, ki jih stran rabi.
const sans = localFont({
  src: "./fonts/sans.woff2",
  weight: "400 700",
  variable: "--font-sans",
  adjustFontFallback: false, // nadomestna pisava pride za šumniki
  declarations: [{ prop: "font-stretch", value: "100% 118%" }],
});
const sansExt = localFont({
  src: "./fonts/sans-ext.woff2", // č, š, ž, ć, đ
  weight: "400 700",
  variable: "--font-sans-ext",
  declarations: [{ prop: "font-stretch", value: "100% 118%" }],
});

// IBM Plex Mono za kodo, imena datotek in terminal, skrajšana enako.
const mono = localFont({ src: "./fonts/mono.woff2", weight: "400", variable: "--font-mono", adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  other: { copyright: `© 2026 ${siteConfig.name}. Vse pravice pridržane.` },
  openGraph: {
    type: "website",
    locale: "sl_SI",
    siteName: siteConfig.name,
    images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: siteConfig.title }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0e16" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

// Teče pred izrisom: označi, da JavaScript deluje, vrne izbrano barvo in sproži
// gradnjo strani (.building, 3 s). Ta teče enkrat na sejo, samo na vrhu prve strani
// in samo, če gibanje ni omejeno. Klik, tipka ali drsenje jo takoj zaključi.
const boot = `(function(){var d=document.documentElement,c=d.classList;c.add('js');try{var a=localStorage.getItem('dc-accent');if(a)d.dataset.accent=a}catch(e){}try{var s=sessionStorage;if(!s.getItem('dc-intro')&&location.pathname==='/'&&!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches){c.add('building');var n=['pointerdown','keydown','wheel','touchmove'],f=function(){c.remove('building');n.forEach(function(x){removeEventListener(x,f)})};n.forEach(function(x){addEventListener(x,f,{passive:true})});setTimeout(f,3100)}s.setItem('dc-intro','1')}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sl" className={`${sans.variable} ${sansExt.variable} ${mono.variable}`} suppressHydrationWarning>
      <body id="top">
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <ThemeProvider>
          <I18nProvider>
            <SkipLink />
            <Navbar />
            <Sidebar />
            <div className="shell">
              <main id="main">{children}</main>
              <Footer />
            </div>
            <PageEffects />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
