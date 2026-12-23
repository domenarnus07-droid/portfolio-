// © 2026 Domen Arnuš. Vse pravice pridržane.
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
        sans: ["var(--font-sans)", "var(--font-sans-ext)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      fontSize: {
        h1: ["clamp(2.6rem, 1.5rem + 3.1vw, 5.25rem)", { lineHeight: "1.02", letterSpacing: "-0.03em" }],
        h2: ["clamp(2rem, 1.4rem + 2vw, 3.5rem)", { lineHeight: "1.08", letterSpacing: "-0.03em" }],
        h3: ["clamp(1.5rem, 1.2rem + 0.9vw, 2.125rem)", { lineHeight: "1.2", letterSpacing: "-0.02em" }],
      },
    },
  },
  plugins: [],
};

export default config;
