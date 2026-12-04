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

/**
 * First word of the name for the greeting, in natural case: names typed in
 * all caps or all lower case ("TEST", "ayşe") become "Test", "Ayşe"; mixed
 * case is kept as typed ("McKenzie"). Turkish rules for i/İ/ı when the
 * person used Turkish.
 */
export function greetingName(fullName: string, lang: "tr" | "en"): string {
  const first = fullName.trim().split(/\s+/)[0] || fullName;
  const locale = lang === "tr" ? "tr-TR" : "en-US";
  const isUpper = first === first.toLocaleUpperCase(locale);
  const isLower = first === first.toLocaleLowerCase(locale);
  if (!isUpper && !isLower) return first;
  const lower = first.toLocaleLowerCase(locale);
  return lower.replace(/(^|[-’'])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase(locale));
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
    heading: "Güzel bir başlangıç",
    greeting: (name: string) => `Merhaba ${name},`,
    paragraphs: [
      "Mira’yı tercih ettiğiniz için teşekkür ederiz. Bilgileriniz bize ulaştı.",
      "Misafirlerinizin her karesinin, her sesli notunun ve her gülümsemesinin güvenle size ulaşacağı bir deneyimi birlikte kurgulayacağız. Ekibimiz size özel bir görüşme için en kısa sürede ulaşacak.",
    ],
    closing: "Saygılarımızla,",
    sign: "Mira Ekibi",
  },
  en: {
    subject: "We’ve received your request",
    heading: "A beautiful beginning",
    greeting: (name: string) => `Hello ${name},`,
    paragraphs: [
      "Thank you for choosing Mira. Your details have reached us.",
      "Together we’ll shape an experience where every photo, every voice note and every smile from your guests reaches you safely. Our team will be in touch shortly to arrange a conversation tailored to you.",
    ],
    closing: "Kind regards,",
    sign: "The Mira team",
  },
} as const;

/** Sent to the person who filled in the form, in the language they used. */
export function contactConfirmationEmail(req: Pick<ContactRequestForMail, "fullName" | "lang">): ContactEmail {
  const c = CONFIRMATION[req.lang];
  const greeting = c.greeting(greetingName(req.fullName, req.lang));
  const text = `${c.heading}\n\n${greeting}\n\n${c.paragraphs.join("\n\n")}\n\n${c.closing}\n${c.sign}\n`;
  const html = layout(
    req.lang,
    `<h1 style="margin:0 0 20px;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:400;color:${INK};">${escapeHtml(c.heading)}</h1>
<p style="margin:0 0 16px;">${escapeHtml(greeting)}</p>
${c.paragraphs.map((p) => `<p style="margin:0 0 16px;">${escapeHtml(p)}</p>`).join("\n")}
<p style="margin:28px 0 0;color:${MUTED};">${escapeHtml(c.closing)}</p>
<p style="margin:4px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:17px;color:${INK};">${escapeHtml(c.sign)}</p>`,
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
