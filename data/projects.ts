// © 2026 Domen Arnuš. Vse pravice pridržane.
// Podatki o projektih, ki so enaki v vseh jezikih. Besedila (opis, zgodba,
// napisi pod slikami) so v lib/dict/*.ts pod ključem "items".
// Prazna povezava ("") pomeni, da se gumb ne prikaže.

export type ProjectId = "elektro-novateh" | "domen-core" | "studyos" | "qr-generator";

export type Project = {
  id: ProjectId;
  title: string;
  tech: string[];
  live: string; // URL delujoče strani
  github: string; // samo, če je repozitorij javen
  cover: string; // posnetek na računalniku (16:10)
  wide: string; // posnetek v vrstici na prvi strani (16:10)
  phone: string; // posnetek na telefonu
  long: { src: string; w: number; h: number }; // dolg posnetek, ki se odpelje na telefonu
  gallery: string[]; // isti vrstni red kot "captions" v slovarju
};

const img = (id: ProjectId, name: string) => `/projects/${id}/${name}.webp`;

export const projects: Project[] = [
  {
    id: "elektro-novateh",
    title: "Elektro Novateh",
    tech: ["HTML", "CSS", "JavaScript", "Node.js", "Express", "MongoDB", "PDFKit"],
    live: "https://elektronovateh.onrender.com",
    github: "",
    cover: img("elektro-novateh", "cover"),
    wide: img("elektro-novateh", "cover"),
    phone: img("elektro-novateh", "telefon"),
    long: { src: img("elektro-novateh", "dolga"), w: 1000, h: 4600 },
    gallery: ["hisa", "za-steno", "zemljevid", "kontakt"].map((n) => img("elektro-novateh", n)),
  },
  {
    id: "domen-core",
    title: "Domen Core",
    tech: ["HTML", "CSS", "JavaScript", "Node.js", "Express", "MongoDB", "Socket.io"],
    live: "https://domen-core.onrender.com",
    github: "",
    cover: img("domen-core", "cover"),
    wide: img("domen-core", "cover"),
    phone: img("domen-core", "telefon"),
    long: { src: img("domen-core", "dolga"), w: 1000, h: 2426 },
    gallery: ["trgovina", "izdelek", "superga", "zemljevid"].map((n) => img("domen-core", n)),
  },
  {
    id: "studyos",
    title: "StudyOS",
    tech: ["React", "Vite", "JavaScript", "Node.js", "Express", "MongoDB"],
    live: "https://aplikacijafaks.onrender.com",
    github: "https://github.com/domenarnus07-droid/aplikacijafaks",
    cover: img("studyos", "cover"),
    wide: img("studyos", "cover"),
    phone: img("studyos", "telefon"),
    long: { src: img("studyos", "dolga"), w: 1000, h: 1319 },
    gallery: ["urnik", "naloge", "zapiski"].map((n) => img("studyos", n)),
  },
  {
    id: "qr-generator",
    title: "QR Generator",
    tech: ["HTML", "CSS", "JavaScript"],
    live: "https://qr-koda.onrender.com",
    github: "https://github.com/domenarnus07-droid/qr-koda",
    cover: img("qr-generator", "cover"),
    wide: img("qr-generator", "izkaznice"),
    phone: img("qr-generator", "telefon"),
    long: { src: img("qr-generator", "dolga"), w: 1000, h: 1301 },
    gallery: ["klic", "izkaznice"].map((n) => img("qr-generator", n)),
  },
];

// Stara (junij 2026) in nova stran Elektro Novateh za drsnik prej/potem.
export const beforeAfter = {
  before: img("elektro-novateh", "prej"),
  after: img("elektro-novateh", "cover"),
};


// Veščine po skupinah. Kje so uporabljene, se izračuna iz polja "tech" zgoraj.
export const skillGroups = {
  front: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS"],
  back: ["Node.js", "Express", "MongoDB", "Socket.io", "PDFKit"],
  tools: ["Git", "Vite"],
};
