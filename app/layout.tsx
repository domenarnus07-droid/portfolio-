import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Poppins } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Gutter } from "@/components/Gutter";
import { PageEffects } from "@/components/PageEffects";
import { SkipLink } from "@/components/SkipLink";
import { I18nProvider } from "@/lib/i18n";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin", "latin-ext"], // latin-ext: č, š, ž
  weight: ["400", "500"],
  variable: "--font-poppins",
  display: "swap",
});

// Naslovi, meni, gumbi in koda.
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-mono", display: "swap" });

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
    { media: "(prefers-color-scheme: dark)", color: "#080d1e" },
    { media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
  ],
};

// Teče pred izrisom: označi, da JavaScript deluje, in uvod pokaže samo enkrat
// na sejo, samo na prvi strani in samo, če gibanje ni omejeno. Vrne tudi izbrano barvo.
const boot = `(function(){var c=document.documentElement.classList;c.add('js');try{var a=localStorage.getItem('dc-accent');if(a)document.documentElement.dataset.accent=a}catch(e){}try{var s=sessionStorage;if(s.getItem('dc-intro')||location.pathname!=='/'||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)c.add('no-intro');s.setItem('dc-intro','1')}catch(e){c.add('no-intro')}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sl" className={`${poppins.variable} ${mono.variable}`} suppressHydrationWarning>
      <body id="top">
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <ThemeProvider>
          <I18nProvider>
            <SkipLink />
            <Navbar />
            <main id="main" className="relative">
              <Gutter />
              {children}
            </main>
            <Footer />
            <PageEffects />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
