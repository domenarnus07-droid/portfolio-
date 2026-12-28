// © 2026 Domen Arnuš. Vse pravice pridržane.
// Kontaktni obrazec: pošlje e-pošto prek Resend.
// Okoljski spremenljivki: RESEND_API_KEY in CONTACT_TO (prejemnik).
// Podrobnosti napak gredo samo v dnevnik strežnika, obiskovalec dobi le kodo.
import { NextResponse } from "next/server";
import { readBrief } from "@/lib/brief";
import { readCall } from "@/lib/call";
import { contactMail } from "@/lib/contactMail";
import { MAX_REQUEST, readFiles } from "@/lib/files";
import { Refused, readRequest } from "@/lib/guard";
import { asLang } from "@/lib/langs";
import { createRateLimit } from "@/lib/rateLimit";
import { sendMail } from "@/lib/sendMail";
import { siteConfig } from "@/lib/siteConfig";

const limited = createRateLimit(5, 10 * 60 * 1000);
// Človek od odprtja strani do poslanega sporočila potrebuje dlje, robot pa ne.
const FASTEST = 2500;

const answer = (status: number) => NextResponse.json({ ok: status === 200 }, { status });
const text = (value: unknown, min: number, max: number): value is string =>
  typeof value === "string" && value.trim().length >= min && value.length <= max;

export async function POST(request: Request) {
  try {
    if (limited(request)) return answer(429); // pred branjem, ker je zahteva s priponko lahko velika
    const { name, email, message, company, brief, took, files, call, lang } = await readRequest(request, MAX_REQUEST);

    // Skrito polje izpolnijo samo roboti. Dobijo tih "uspeh".
    if (company) return answer(200);

    const valid =
      text(name, 2, 100) &&
      text(email, 5, 200) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) &&
      text(message, 5, 5000) &&
      typeof took === "number" && took >= FASTEST;
    const uploads = readFiles(files);
    const booking = call === undefined ? undefined : readCall(call);
    if (!valid || !uploads || booking === null) return answer(400);

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw new Error("Manjka RESEND_API_KEY.");
    await sendMail(apiKey, {
      from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO || siteConfig.email],
      reply_to: email,
      ...contactMail({ name, email, message, brief: readBrief(brief), call: booking, lang: asLang(String(lang)), files: uploads }),
    });
    return answer(200);
  } catch (error) {
    if (error instanceof Refused) return answer(error.status);
    console.error("Kontakt:", error);
    return answer(500);
  }
}
