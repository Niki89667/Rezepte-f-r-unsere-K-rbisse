// E-Mail-Versand über Resend (resend.com, kostenlos bis 3.000 Mails im Monat).
// Ohne RESEND_API_KEY wird nichts verschickt; die Funktion meldet das zurück.

export type Mail = { to: string; subject: string; text: string; replyTo?: string };

export function mailConfigured(env: Record<string, string | undefined> = process.env) {
  return Boolean(env.RESEND_API_KEY && env.MAIL_FROM);
}

export async function sendMail(
  mail: Mail,
  fetchFn: typeof fetch = fetch,
  env: Record<string, string | undefined> = process.env,
): Promise<boolean> {
  if (!mailConfigured(env)) return false;
  const res = await fetchFn("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [mail.to],
      subject: mail.subject,
      text: mail.text,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
    }),
  });
  return res.ok;
}

/** Text der Kündigungsbestätigung nach § 312k Abs. 4 BGB: Inhalt, Datum und Uhrzeit des Eingangs. */
export function cancellationConfirmation(c: {
  name: string;
  contract: string;
  timing: string;
  at: Date;
  direct: boolean;
  endsAt?: string | null;
  product: string;
  provider: string;
}): string {
  const when = c.at.toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "long", timeStyle: "short" });
  return [
    `Hallo ${c.name},`,
    "",
    `wir bestätigen den Eingang eurer Kündigung bei ${c.product}.`,
    "",
    `Eingang: ${when} Uhr (deutsche Zeit)`,
    `Art: ${c.timing === "ausserordentlich" ? "Außerordentliche Kündigung" : "Ordentliche Kündigung zum nächstmöglichen Zeitpunkt"}`,
    c.contract ? `Vertrag: ${c.contract}` : "",
    "",
    c.direct
      ? c.endsAt
        ? `Euer Abo ist gekündigt. Der Vertrag endet am ${new Date(c.endsAt).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" })}.`
        : "Euer Abo ist gekündigt und endet zum Ende des bezahlten Zeitraums. Das genaue Datum seht ihr im Gastgeber-Bereich unter „Abo“."
      : "Wir ordnen die Kündigung eurem Vertrag zu und teilen euch unverzüglich in einer weiteren E-Mail das Datum mit, zu dem er endet.",
    "",
    "Viele Grüße",
    c.provider,
  ]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");
}
