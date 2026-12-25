// © 2026 Domen Arnuš. Vse pravice pridržane.
// Oznaka zadnje spremembe za nogo strani. Na Vercelu pride iz okolja, drugje iz gita.
function commit() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA;
  try {
    return require("child_process").execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

// Naslov strani. Ko v Vercelu dodaš svojo domeno, jo ob naslednji objavi prevzame sam;
// drugje ga nastavi SITE_URL (npr. https://www.primer.si).
function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const own = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return own && !own.endsWith(".vercel.app") ? `https://${own}` : "https://domen-developer.vercel.app";
}

// Kdor stran odpre v terminalu (curl), dobi vizitko iz app/vizitka.
const terminal = [{ type: "header", key: "user-agent", value: ".*(?:curl|HTTPie|xh|PowerShell)/.*" }];

// Brskalnik naloži in zažene samo tisto, kar pride s te strani. Vgrajene skripte
// ("unsafe-inline") rabi Next.js, ker so strani pripravljene vnaprej.
const dev = process.env.NODE_ENV === "development";
const preview = process.env.VERCEL_ENV === "preview" ? " https://vercel.live" : ""; // Vercelova orodna vrstica
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${preview}`,
  `style-src 'self' 'unsafe-inline'${preview}`,
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}${preview}`,
  `frame-src ${preview.trim() || "'none'"}`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // "standalone" omogoča vitek Docker image (samo potrebne datoteke)
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  env: { NEXT_PUBLIC_COMMIT: commit(), NEXT_PUBLIC_SITE_URL: siteUrl(), NEXT_PUBLIC_YEAR: String(new Date().getFullYear()) },
  experimental: { globalNotFound: true },
  // Slovenščina je na naslovih brez jezika, strani zanjo pa so v app/[lang] kot "/sl".
  async redirects() {
    return [
      { source: "/sl", destination: "/", permanent: true },
      { source: "/sl/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", has: terminal, destination: "/vizitka/sl" },
        { source: "/:lang(en|hr|de)", has: terminal, destination: "/vizitka/:lang" },
      ],
      afterFiles: ["/", "/projekti/:id", "/zasebnost", "/brez-povezave"].map((source) => ({ source, destination: `/sl${source === "/" ? "" : source}` })),
    };
  },
  async headers() {
    return [
      // Slike se redko menjajo, zato jih brskalnik teden dni ne sprašuje znova.
      { source: "/projects/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
