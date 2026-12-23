// © 2026 Domen Arnuš. Vse pravice pridržane.
// Logotip "DA | Domen Arnuš", prilagodi se temi.
export function Logo() {
  return (
    <span className="inline-flex min-h-11 items-center gap-3">
      <span className="text-2xl font-bold leading-none" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>DA</span>
      <span className="hidden h-6 w-px bg-current opacity-30 min-[360px]:block" aria-hidden="true" />
      <span className="hidden text-sm font-semibold min-[360px]:inline">Domen Arnuš</span>
    </span>
  );
}
