# Domen Arnuš — Portfolio

Osebna developer portfolio stran (vizitka) z predstavitvijo projektov.

Zgrajeno z **Next.js (App Router)**, **TypeScript** in **Tailwind CSS**. Animacije so v CSS, brez dodatne knjižnice. Pisavi **Mona Sans** in **IBM Plex Mono** sta skrajšani na znake, ki jih stran rabi (`app/fonts`, licenca OFL). Slike gredo skozi `components/Img.tsx` in se pripravijo takoj po odprtju, pred drsenjem (`lib/near.ts`), okras se naloži po prikazu (`components/AfterLoad.tsx`). Kontaktni obrazec pošilja e-pošto prek **Resend**.

## Funkcije
- Računalnik in telefon na vrhu, na katerih se menjajo posnetki pravih projektov
- Elektro Novateh kot glavni projekt z drsnikom prej/zdaj
- Stran za vsak projekt (`/projekti/<id>`): izhodišče, izziv, rešitev, posnetki
- Navigacija kot drevo datotek, terminal
- Črke iz pik (`lib/pixels.ts`) riše pisalo: logotip in ime podjetja, ki ga obiskovalec preoblikuje, dopolni in shrani (`components/PixelName.tsx`, `lib/nameArt.ts`); ročni podpis v nogi je v `lib/signature.ts`; ob prehodu med stranmi se logotip razleti (`lib/logoFly.ts`)
- Brez povezave se odpre igra s kačo (`app/sw.js`, `/brez-povezave`)
- Obrazec sprejme do 3 priponke (`lib/files.ts`) in predlog termina za klic; ure, dnevi in trajanje so v `lib/call.ts`
- Vizitka za tisk in podpis za e-pošto: `node scripts/card.js <naslov strani> <mapa>`
- Prava koda strani v ozadju vrha (`components/CodeField.tsx`), tema se zamenja vrstico za vrstico (`lib/viewTransition.ts`)
- Stran se ob prvem odprtju zgradi iz obrisov (`lib/build.ts`), git veja kaže, kje si (`components/GitLine.tsx`)
- Animacije, ki se enkrat sprožijo same (drsnik, telefon, terminal, commiti), gredo skozi `lib/useSeen.ts`
- Videz e-pošte iz obrazca je v `lib/contactMail.ts`
- Rentgen pokaže izsek prave kode pod sliko projekta (`components/XRay.tsx`, `data/xray.ts`)
- Kontaktni obrazec (Resend) s tremi kliki za povpraševanje, ki pokaže pravi odgovor strežnika
- Sestavi si stran: obiskovalec izbere ime, dejavnost in barvo ter vidi predogled (`components/SiteBuilder.tsx`, `lib/mock.ts`)
- Preveri svojo stran: strežnik enkrat odpre vpisani naslov in oceni osem stvari (`lib/siteCheck.ts`; `lib/publicFetch.ts` ne spusti v zasebna omrežja)
- Praznična koda od 1. decembra do 6. januarja (`components/CodeSnow.tsx`)
- QR koda v živo na strani projekta QR Generator (`lib/qr.ts`)
- Stran 404, ki predlaga najbližji pravi naslov (`lib/suggest.ts`)
- Zadnji commiti iz javnih repozitorijev (`lib/github.ts`, osvežijo se vsako uro)
- Slovenščina na `/`, angleščina na `/en`, hrvaščina na `/hr`, nemščina na `/de` (`lib/langs.ts`, `lib/seo.ts`); temni in svetli način
- Zamisel iz "Sestavi si stran" kot povezava za stranko (`lib/idea.ts`)
- Poročilo PDF iz "Preveri svojo stran", narejeno v brskalniku brez knjižnice (`lib/report/`); gumb je zaenkrat zakomentiran v `components/SiteCheck.tsx`
- Vizitka v terminalu: `curl -L <naslov strani>`, v Windows `curl.exe -L` (`app/vizitka`, preusmeritev v `next.config.js`)
- Spoštuje nastavitev za omejeno gibanje in deluje na telefonu
- SEO: opisi, sitemap, strukturirani podatki, slike za deljenje

## Varnost
- Glave, med njimi Content-Security-Policy, so v `next.config.js`. Nov zunanji vir (skripta, slika, API) je treba tam dovoliti.
- Oba API-ja sprejmeta samo zahteve s te strani, v JSON in do 32 kB (`lib/guard.ts`), z omejitvijo poskusov
- Ranljivosti v paketih spremlja Dependabot (`.github/dependabot.yml`): ko jo najde, pripravi zahtevek za združitev
- Stran o zasebnosti je `/zasebnost`, besedilo je v slovarju pod `privacy`. Dopolni ga, ko dodaš kaj, kar zbira ali pošilja podatke

## Zagon (razvoj)
```bash
npm install
npm run dev
```
Privzeti port je **3888** (z banerjem). Odpri http://localhost:3888.

> Drugačen port: `PORT=3000 npm run dev`. Brez banerja: `npm run dev:plain`.

## Okoljske spremenljivke
Kopiraj `.env.example` v `.env.local` in izpolni:
```
RESEND_API_KEY=re_...
CONTACT_TO=domen.arnus07@gmail.com
```
Brez `RESEND_API_KEY` stran deluje, le kontaktni obrazec javi napako.

## Urejanje vsebine
- **Besedila (vsa, v štirih jezikih):** [lib/dict/sl.ts](lib/dict/sl.ts), [en.ts](lib/dict/en.ts), [hr.ts](lib/dict/hr.ts), [de.ts](lib/dict/de.ts)
- **Projekti (slike, povezave, tehnologije):** [data/projects.ts](data/projects.ts)
- **Ime, kontakti, povezave, CV:** [lib/siteConfig.ts](lib/siteConfig.ts). Gumb za CV se pokaže, ko dodaš `public/cv.pdf` in nastaviš `cvPath`.
- **Barve / tema:** CSS spremenljivke v [app/globals.css](app/globals.css)
- **Posnetki projektov:** izvirniki so v `images/<id>/` (`cover`, `telefon`, `dolga` in ostali, vsaj 2560 px široki). Po vsaki novi ali zamenjani sliki poženi `npm run images`, da se v `public/projects/` pripravijo vse velikosti
- **Logotip:** pike so v `lib/banner.ts` (meni, e-pošta), ikono zavihka pripravi `npm run icons`
- **Dirka nalaganja:** teža strani je v `lib/race.ts`. Po večji spremembi jo izmeri znova
- **Slike za deljenje:** `public/og/` (1200 × 630), za ostale jezike v mapah `en`, `hr` in `de`. Po menjavi povečaj številko v `lib/seo.ts`

## Build (produkcija)
```bash
npm run build
npm start
```

## Deploy

### Lastna domena
Domeno dodaj v Vercelu (Project → Settings → Domains) in stran znova objavi. Naslov v povezavah, sitemapu, vizitki in poročilu se zamenja sam (`siteUrl` v `next.config.js`). Na drugem gostovanju nastavi `SITE_URL`.

### Vercel (priporočeno za Next.js)
1. Potisni kodo na GitHub.
2. Na https://vercel.com → **Add New → Project** → izberi repo.
3. Vercel samodejno zazna Next.js (brez posebnih nastavitev).
4. V **Settings → Environment Variables** dodaj `RESEND_API_KEY` (in `CONTACT_TO`).
5. **Deploy**.

### Docker (lasten strežnik)
Projekt uporablja `output: "standalone"` (glej `next.config.js`).
```bash
# Gradnja slike
docker build -t domen-portfolio .

# Zagon (port 3000, z env za kontakt)
docker run -p 3000:3000 \
  -e RESEND_API_KEY=re_... \
  -e CONTACT_TO=domen.arnus07@gmail.com \
  domen-portfolio
```
Odpri http://localhost:3000.

## Struktura
```
app/              # strani, api/contact, koda.txt, sitemap
components/       # deli strani
data/projects.ts  # projekti
lib/dict/         # besedila SL, EN, HR
lib/siteConfig.ts # kontakti in povezave
public/projects/  # posnetki projektov
scripts/dev.js    # razvojni zagon z banerjem
```

---
© 2026 Domen Arnuš. Vse pravice pridržane, pogoji so v datoteki [LICENSE](LICENSE).
