import type { Config } from "tailwindcss";

// Barve so vezane na CSS spremenljivke (glej globals.css),
// zato jih spremeniš na enem mestu za obe temi.
const color = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: color("primary"), on: color("on-primary") },
        ok: color("ok"),
        danger: color("danger"),
        bg: color("bg"),
        raised: color("raised"),
        surface: color("surface"),
        fg: color("fg"),
        muted: color("muted"),
        border: color("border"),
      },
      fontFamily: {
        sans: ["var(--font-poppins)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      fontSize: {
        h1: ["clamp(2rem, 1.35rem + 2.4vw, 3.5rem)", { lineHeight: "1.15", letterSpacing: "-0.045em" }],
        h2: ["clamp(1.375rem, 1.15rem + 0.9vw, 2rem)", { lineHeight: "1.25", letterSpacing: "-0.035em" }],
      },
    },
  },
  plugins: [],
};

export default config;
