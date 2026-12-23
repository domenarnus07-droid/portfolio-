// © 2026 Domen Arnuš. Vse pravice pridržane.
import next from "eslint-config-next/core-web-vitals";

const config = [
  { ignores: [".next/**", "next-env.d.ts"] },
  ...next,
  // Pravili veljata za React Compiler, ki ga stran ne uporablja.
  { rules: { "react-hooks/refs": "off", "react-hooks/set-state-in-effect": "off" } },
];
export default config;
