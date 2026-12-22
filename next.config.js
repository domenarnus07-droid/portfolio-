// Oznaka zadnje spremembe za nogo strani. Na Vercelu pride iz okolja, drugje iz gita.
function commit() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA;
  try {
    return require("child_process").execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // "standalone" omogoča vitek Docker image (samo potrebne datoteke)
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  env: { NEXT_PUBLIC_COMMIT: commit() },
  images: {
    // Samo WebP: AVIF je le malo manjši, prva obdelava slike pa traja desetkrat dlje.
    formats: ["image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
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
