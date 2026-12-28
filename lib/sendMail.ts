// © 2026 Domen Arnuš. Vse pravice pridržane.
// Pošiljanje prek Resendovega API-ja, brez njihove knjižnice in njenih odvisnosti.
type Mail = { from: string; to: string[]; reply_to: string; subject: string; html: string; text: string; attachments?: { filename: string; content: string }[] };

export async function sendMail(apiKey: string, mail: Mail) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(mail),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}
