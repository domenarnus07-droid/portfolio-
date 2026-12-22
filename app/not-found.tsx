"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="container-px flex min-h-[70svh] flex-col items-start justify-center pt-16">
      <h1 className="text-h1 font-semibold">{t.notFound.title}</h1>
      <p className="mt-4 text-lg text-muted">{t.notFound.text}</p>
      <Link href="/" className="btn btn-primary mt-8">{t.notFound.back}</Link>
    </div>
  );
}
