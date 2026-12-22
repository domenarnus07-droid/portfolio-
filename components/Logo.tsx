// Logotip "DA | Domen Arnuš", prilagodi se temi.
export function Logo() {
  return (
    <span className="inline-flex min-h-11 items-center gap-3">
      <span className="text-2xl font-bold leading-none" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>DA</span>
      <span className="h-6 w-px bg-current opacity-30" aria-hidden="true" />
      <span className="font-mono text-sm font-semibold">Domen Arnuš</span>
    </span>
  );
}
