// © 2026 Domen Arnuš. Vse pravice pridržane.
// Besedila poročila. Naloži se šele, ko obiskovalec klikne na gumb. "how" pove stranki,
// zakaj je stvar pomembna in kako se popravi.
import type { Lang } from "../langs";
import type { CheckId } from "../siteCheck";

type Text = {
  title: string; file: string; score: string;
  good: string; bad: string; fix: string; fine: string; from: string; offer: string;
  how: Record<CheckId, string>;
};

export const texts: Record<Lang, Text> = {
  sl: {
    title: "Poročilo o spletni strani", file: "porocilo", score: "je v redu",
    good: "Stran je opravila vseh osem pregledov. Tehnično je dobro postavljena.",
    bad: "Stran sem pregledal z enim obiskom, tako kot jo vidijo obiskovalci in Google. Spodaj je, kaj se splača popraviti in kaj že deluje.",
    fix: "Kaj popraviti", fine: "Kar je v redu", from: "Pregled je pripravil", offer: "Vse s tega seznama lahko uredim.",
    how: {
      https: "Brskalnik ob taki strani opozori, da ni varna. Rešitev je brezplačen certifikat in preusmeritev vseh naslovov na https.",
      speed: "Obiskovalec med čakanjem gleda prazen zaslon. Pomaga predpomnilnik ali hitrejše gostovanje.",
      phone: "Besedilo je na telefonu premajhno in stran se premika levo in desno. Stran potrebuje postavitev za manjše zaslone.",
      title: "Naslov je prva stvar, ki jo ljudje preberejo v Googlu. Naj pove, kaj podjetje dela in kje.",
      description: "Brez opisa Google sam izbere del besedila s strani. Dva stavka o ponudbi povesta več.",
      share: "Ko nekdo pošlje povezavo v sporočilu, se pokaže samo naslov. S sliko je povezava opazna in videti urejena.",
      gzip: "Stran prenese več podatkov, kot je treba, kar se pozna na mobilnem omrežju. Stiskanje se vklopi na strežniku.",
      headers: "Zaščitne glave brskalniku povedo, česa na strani ne sme dovoliti. Dodajo se v nastavitvah strežnika.",
    },
  },
  en: {
    title: "Website report", file: "report", score: "is fine",
    good: "The site passed all eight checks. Technically it is set up well.",
    bad: "I checked the site with a single visit, the way visitors and Google see it. Below is what is worth fixing and what already works.",
    fix: "What to fix", fine: "What is fine", from: "Report prepared by", offer: "I can fix everything on this list.",
    how: {
      https: "Browsers warn that a site like this is not secure. The fix is a free certificate and a redirect of every address to https.",
      speed: "Visitors stare at a blank screen while they wait. Caching or faster hosting helps.",
      phone: "On a phone the text is too small and the page moves left and right. The site needs a layout for smaller screens.",
      title: "The title is the first thing people read in Google. It should say what the company does and where.",
      description: "Without a description Google picks a piece of text from the page. Two sentences about the business say more.",
      share: "When someone sends the link in a message, only the address shows. With an image the link stands out and looks tidy.",
      gzip: "The site transfers more data than it has to, which shows on mobile networks. Compression is switched on at the server.",
      headers: "Security headers tell the browser what it must not allow on the page. They are added in the server settings.",
    },
  },
  hr: {
    title: "Izvještaj o web stranici", file: "izvjestaj", score: "je u redu",
    good: "Stranica je prošla svih osam provjera. Tehnički je dobro postavljena.",
    bad: "Stranicu sam pregledao jednim posjetom, onako kako je vide posjetitelji i Google. Ispod je što se isplati popraviti i što već radi.",
    fix: "Što popraviti", fine: "Što je u redu", from: "Pregled je pripremio", offer: "Sve s ovog popisa mogu srediti.",
    how: {
      https: "Preglednik kod takve stranice upozorava da nije sigurna. Rješenje je besplatan certifikat i preusmjeravanje svih adresa na https.",
      speed: "Posjetitelj dok čeka gleda prazan zaslon. Pomaže predmemorija ili brži hosting.",
      phone: "Tekst je na mobitelu premalen i stranica se pomiče lijevo i desno. Stranica treba raspored za manje zaslone.",
      title: "Naslov je prvo što ljudi pročitaju u Googleu. Neka kaže čime se tvrtka bavi i gdje.",
      description: "Bez opisa Google sam odabere dio teksta sa stranice. Dvije rečenice o ponudi kažu više.",
      share: "Kad netko pošalje poveznicu u poruci, vidi se samo adresa. Sa slikom je poveznica uočljiva i izgleda uredno.",
      gzip: "Stranica prenosi više podataka nego što treba, što se osjeti na mobilnoj mreži. Kompresija se uključuje na poslužitelju.",
      headers: "Sigurnosna zaglavlja govore pregledniku što na stranici ne smije dopustiti. Dodaju se u postavkama poslužitelja.",
    },
  },
  de: {
    title: "Bericht zur Website", file: "bericht", score: "in Ordnung",
    good: "Die Website hat alle acht Prüfungen bestanden. Technisch ist sie gut aufgesetzt.",
    bad: "Ich habe die Website mit einem einzigen Besuch geprüft, so wie Besucher und Google sie sehen. Unten steht, was sich zu verbessern lohnt und was schon funktioniert.",
    fix: "Was zu verbessern ist", fine: "Was in Ordnung ist", from: "Geprüft von", offer: "Alles auf dieser Liste kann ich in Ordnung bringen.",
    how: {
      https: "Browser warnen, dass eine solche Website nicht sicher ist. Die Lösung ist ein kostenloses Zertifikat und die Weiterleitung aller Adressen auf https.",
      speed: "Besucher sehen beim Warten einen leeren Bildschirm. Ein Cache oder schnelleres Hosting hilft.",
      phone: "Auf dem Handy ist der Text zu klein und die Seite verschiebt sich seitlich. Sie braucht ein Layout für kleinere Bildschirme.",
      title: "Der Titel ist das Erste, was Menschen bei Google lesen. Er sollte sagen, was die Firma macht und wo.",
      description: "Ohne Beschreibung wählt Google selbst einen Text aus. Zwei Sätze über das Angebot sagen mehr.",
      share: "Wird der Link in einer Nachricht verschickt, erscheint nur die Adresse. Mit einem Bild fällt er auf und wirkt gepflegt.",
      gzip: "Die Website überträgt mehr Daten als nötig, was man im Mobilfunknetz merkt. Die Komprimierung wird auf dem Server eingeschaltet.",
      headers: "Sicherheits-Header sagen dem Browser, was er auf der Seite nicht erlauben darf. Sie kommen in die Servereinstellungen.",
    },
  },
};
