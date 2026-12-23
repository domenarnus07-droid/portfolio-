// © 2026 Domen Arnuš. Vse pravice pridržane.
// Kontaktni obrazec: pošlje e-pošto prek Resend.
// Okoljski spremenljivki: RESEND_API_KEY in CONTACT_TO (prejemnik).
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { readBrief } from "@/lib/brief";
import { contactMail } from "@/lib/contactMail";
import { createRateLimit } from "@/lib/rateLimit";
import { siteConfig } from "@/lib/siteConfig";

const limited = createRateLimit(5, 10 * 60 * 1000);

const text = (value: unknown, min: number, max: number) =>
  typeof value === "string" && value.trim().length >= min && value.length <= max;

export async function POST(request: Request) {
  if (limited(request)) {
    return NextResponse.json({ error: "Preveč poskusov. Poskusi kasneje." }, { status: 429 });
  }

  try {
    const { name, email, message, company, brief } = await request.json();

    // Skrito polje izpolnijo samo roboti. Dobijo tih "uspeh".
    if (company) return NextResponse.json({ ok: true });

    const valid =
      text(name, 2, 100) &&
      text(email, 5, 200) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) &&
      text(message, 5, 5000);
    if (!valid) {
      return NextResponse.json({ error: "Neveljavni podatki obrazca." }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Manjka RESEND_API_KEY." }, { status: 500 });
    }

    // Resend napake ne vrže, ampak jo vrne, zato jo je treba preveriti.
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO || siteConfig.email],
      reply_to: email,
      ...contactMail({ name, email, message, brief: readBrief(brief) }),
    });
    if (error) {
      console.error("Resend:", error);
      return NextResponse.json({ error: "Napaka pri pošiljanju sporočila." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Kontakt:", err);
    return NextResponse.json({ error: "Napaka pri pošiljanju sporočila." }, { status: 500 });
  }
}
