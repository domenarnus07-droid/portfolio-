// © 2026 Domen Arnuš. Vse pravice pridržane.
// Osrednja konfiguracija strani: podatki, ki so enaki v vseh jezikih.
export const siteConfig = {
  name: "Domen Arnuš",
  title: "Domen Arnuš, izdelava spletnih strani in aplikacij",
  description:
    "Spletni razvijalec iz Slovenije. Izdelujem spletne strani, spletne trgovine in aplikacije, od videza do strežnika. Oglej si projekte in mi piši.",
  url: "https://domen-developer.vercel.app",
  email: "domen.arnus07@gmail.com",
  phone: "031 859 165",
  phoneHref: "tel:+38631859165",
  whatsapp: "https://wa.me/38631859165",
  social: {
    github: "https://github.com/domenarnus07-droid",
    linkedin: "https://www.linkedin.com/in/domen-arnu%C5%A1-836a11418/",
  },
  repo: "https://github.com/domenarnus07-droid/portfolio-",
  // Življenjepis daj v /public (npr. /public/cv.pdf). Prazno = gumb se skrije.
  cvPath: "",
} as const;

// Navigacija: sidro na prvi strani, ključ v slovarju (t.nav) in končnica
// datoteke v drevesu na levi. "projects" je mapa, v njej so strani projektov.
export const navLinks = [
  { id: "home", key: "home", ext: ".tsx" },
  { id: "projects", key: "projects", ext: "/" },
  { id: "services", key: "services", ext: ".ts" },
  { id: "builder", key: "builder", ext: ".tsx" },
  { id: "check", key: "check", ext: ".ts" },
  { id: "about", key: "about", ext: ".md" },
  { id: "changes", key: "changes", ext: ".log" },
  { id: "contact", key: "contact", ext: ".ts" },
] as const;
