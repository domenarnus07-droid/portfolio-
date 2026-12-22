"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="container-px flex min-h-[70svh] flex-col items-start justify-center pt-16">
      <p className="font-mono text-danger">Error 404</p>
      <h1 className="mt-3 font-mono text-h1 font-semibold">{t.notFound.title}</h1>
      <p className="mt-4 text-lg text-muted">{t.notFound.text}</p>
      <Link href="/" className="btn btn-primary mt-8">{t.notFound.back}</Link>
    </div>
  );
}
