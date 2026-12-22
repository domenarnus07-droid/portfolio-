import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Sidebar } from "@/components/Sidebar";
import { PageEffects } from "@/components/PageEffects";
import { SkipLink } from "@/components/SkipLink";
import { I18nProvider } from "@/lib/i18n";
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

// Samo za kodo, imena datotek in terminal, zato se ne nalaga vnaprej.
const mono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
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

// Teče pred izrisom: označi, da JavaScript deluje, in uvod pokaže samo enkrat
// na sejo, samo na prvi strani in samo, če gibanje ni omejeno. Vrne tudi izbrano barvo.
const boot = `(function(){var c=document.documentElement.classList;c.add('js');try{var a=localStorage.getItem('dc-accent');if(a)document.documentElement.dataset.accent=a}catch(e){}try{var s=sessionStorage;if(s.getItem('dc-intro')||location.pathname!=='/'||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)c.add('no-intro');s.setItem('dc-intro','1')}catch(e){c.add('no-intro')}})()`;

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
