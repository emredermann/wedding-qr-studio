import { formatPhone } from "../phone.ts";

/**
 * Emails sent after the "contact us" form: a confirmation to the person and a
 * notification to the team. Plain builders (no I/O, dependency-free) so
 * `node --test` can load them; `mail.ts` sends what they return.
 */

export interface ContactEmail {
  subject: string;
  text: string;
  html: string;
}

export interface ContactRequestForMail {
  fullName: string;
  email: string;
  phone: string | null;
  note: string | null;
  source: string | null;
  lang: "tr" | "en";
}

const INK = "#1f1c19";
const MUTED = "#746f6a";
const PAPER = "#f8f6f3";
const RULE = "#e7e3de";

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** First word of the name, for a friendly greeting ("Ayşe Yılmaz" → "Ayşe"). */
function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

/** A quiet, single-column layout that holds up in every mail client (tables, inline styles). */
function layout(lang: "tr" | "en", inner: string): string {
  return `<!doctype html>
<html lang="${lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:${PAPER};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};">
<tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid ${RULE};border-radius:12px;">
<tr><td style="padding:36px 36px 8px;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:${INK};">Mira</td></tr>
<tr><td style="padding:8px 36px 36px;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:${INK};">
${inner}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

const CONFIRMATION = {
  tr: {
    subject: "Talebinizi aldık",
    heading: "Talebinizi aldık",
    body: (name: string) =>
      `Merhaba ${name}, Mira’ya ilginiz için teşekkür ederiz. Bilgileriniz bize ulaştı; ekibimiz en kısa sürede sizinle iletişime geçecek.`,
    sign: "Mira Ekibi",
  },
  en: {
    subject: "We’ve received your request",
    heading: "We’ve received your request",
    body: (name: string) =>
      `Hello ${name}, thank you for your interest in Mira. Your details have reached us; our team will get in touch with you shortly.`,
    sign: "The Mira team",
  },
} as const;

/** Sent to the person who filled in the form, in the language they used. */
export function contactConfirmationEmail(req: Pick<ContactRequestForMail, "fullName" | "lang">): ContactEmail {
  const c = CONFIRMATION[req.lang];
  const name = firstName(req.fullName);
  const text = `${c.heading}\n\n${c.body(name)}\n\n— ${c.sign}\n`;
  const html = layout(
    req.lang,
    `<h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:400;color:${INK};">${escapeHtml(c.heading)}</h1>
<p style="margin:0 0 24px;">${escapeHtml(c.body(name))}</p>
<p style="margin:0;color:${MUTED};">— ${escapeHtml(c.sign)}</p>`,
  );
  return { subject: c.subject, text, html };
}

/** Sent to the team for each new request (always Turkish); replying goes to the person. */
export function contactNotificationEmail(req: ContactRequestForMail): ContactEmail {
  const rows: Array<[string, string]> = [
    ["Ad soyad", req.fullName],
    ["E-posta", req.email],
    ["Telefon", req.phone ? formatPhone(req.phone) : "—"],
    ["Kaynak", req.source ?? "—"],
    ["Dil", req.lang === "en" ? "İngilizce" : "Türkçe"],
    ["Not", req.note ?? "—"],
  ];
  const text = `Yeni iletişim talebi\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nBu e-postayı yanıtlarsanız cevabınız doğrudan ${req.email} adresine gider.\n`;
  const html = layout(
    "tr",
    `<h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:400;color:${INK};">Yeni iletişim talebi</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${RULE};">
${rows
  .map(
    ([k, v]) =>
      `<tr><td valign="top" style="padding:10px 12px 10px 0;border-bottom:1px solid ${RULE};color:${MUTED};font-size:13px;white-space:nowrap;">${escapeHtml(k)}</td><td style="padding:10px 0;border-bottom:1px solid ${RULE};white-space:pre-wrap;">${escapeHtml(v)}</td></tr>`,
  )
  .join("\n")}
</table>
<p style="margin:20px 0 0;color:${MUTED};font-size:13px;">Bu e-postayı yanıtlarsanız cevabınız doğrudan ${escapeHtml(req.email)} adresine gider.</p>`,
  );
  return { subject: `Yeni iletişim talebi: ${req.fullName}`, text, html };
}
