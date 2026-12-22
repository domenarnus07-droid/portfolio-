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
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      fontSize: {
        h1: ["clamp(2.25rem, 1.6rem + 2.6vw, 3.75rem)", { lineHeight: "1.1", letterSpacing: "-0.025em" }],
        h2: ["clamp(1.625rem, 1.35rem + 1.1vw, 2.25rem)", { lineHeight: "1.2", letterSpacing: "-0.02em" }],
      },
    },
  },
  plugins: [],
};

export default config;
