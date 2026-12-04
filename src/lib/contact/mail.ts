import "server-only";

import { contactConfirmationEmail, contactNotificationEmail, type ContactEmail, type ContactRequestForMail } from "@/lib/contact/emails";

/**
 * Sends the contact-form emails through Resend (https://resend.com) over its
 * HTTP API. Off until RESEND_API_KEY is set; the form keeps saving requests
 * either way, and a failed send never fails the form.
 *
 *   RESEND_API_KEY      API key (Resend → API Keys), with miraguest.com verified
 *   CONTACT_EMAIL_FROM  sender, default "Mira <support@miraguest.com>"
 *   CONTACT_NOTIFY_TO   where new requests are announced, default support@miraguest.com
 */
const DEFAULT_FROM = "Mira <support@miraguest.com>";
const DEFAULT_NOTIFY = "support@miraguest.com";

export function contactMailEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

async function send(to: string, mail: ContactEmail, replyTo?: string): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_EMAIL_FROM?.trim() || DEFAULT_FROM,
      to: [to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

/** Confirmation to the person + notification to the team; errors are logged, never thrown. */
export async function sendContactEmails(req: ContactRequestForMail, { confirm = true }: { confirm?: boolean } = {}): Promise<void> {
  if (!contactMailEnabled()) return;
  const notifyTo = process.env.CONTACT_NOTIFY_TO?.trim() || DEFAULT_NOTIFY;
  const results = await Promise.allSettled([
    confirm ? send(req.email, contactConfirmationEmail(req)) : Promise.resolve(),
    send(notifyTo, contactNotificationEmail(req), req.email),
  ]);
  for (const r of results) if (r.status === "rejected") console.error("[contact] email failed", r.reason);
}
