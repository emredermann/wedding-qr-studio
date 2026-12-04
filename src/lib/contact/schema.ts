import { z } from "zod";

import { isPlausiblePhone, normalisePhone } from "../phone.ts";

/**
 * "Contact us" form (shared by the page and the API; dependency-free apart
 * from zod so `node --test` can load it).
 */
export const CONTACT_LIMITS = { name: 80, email: 160, note: 2000 } as const;

/**
 * Invisible characters that can hide or reorder text (bidi overrides,
 * zero-width marks) and control characters other than newline / tab.
 */
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/;

/** Letters (any language) with spaces, apostrophes, dots and hyphens between them. */
const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '’.-]+[\p{L}\p{M}]+)*\.?$/u;

/**
 * Stricter than the general email syntax: a sensible local part (≤ 64, no
 * leading / trailing / double dots) and a real-looking domain (labels of
 * letters, digits and inner hyphens; a letter-only TLD of 2+ characters).
 */
const EMAIL_LOCAL = /^[a-z0-9!#$%&*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&*+/=?^_`{|}~-]+)*$/;
const EMAIL_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function isPlausibleEmail(email: string): boolean {
  const at = email.lastIndexOf("@");
  if (at < 1 || email.indexOf("@") !== at) return false;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (local.length > 64 || !EMAIL_LOCAL.test(local)) return false;
  const labels = domain.split(".");
  if (labels.length < 2 || domain.length > 253) return false;
  if (!labels.every((l) => EMAIL_LABEL.test(l))) return false;
  return /^[a-z]{2,24}$/.test(labels[labels.length - 1]);
}

/** Common misspellings of popular mail domains → the intended one. */
const DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmal.com": "gmail.com", "gamil.com": "gmail.com",
  "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gmail.cm": "gmail.com", "gmail.om": "gmail.com",
  "gmail.com.tr": "gmail.com", "gnail.com": "gmail.com", "gmaill.com": "gmail.com",
  "hotmial.com": "hotmail.com", "hotmai.com": "hotmail.com", "hotmal.com": "hotmail.com", "hotmail.co": "hotmail.com",
  "hotmail.con": "hotmail.com", "hotmil.com": "hotmail.com",
  "outlok.com": "outlook.com", "outllok.com": "outlook.com", "outlook.co": "outlook.com", "outlook.con": "outlook.com",
  "yahoo.co": "yahoo.com", "yahoo.con": "yahoo.com", "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com",
  "icloud.co": "icloud.com", "icloud.con": "icloud.com", "iclod.com": "icloud.com", "icoud.com": "icloud.com",
};

/** "ayse@gmial.com" → "ayse@gmail.com"; null when nothing looks mistyped. */
export function suggestEmailFix(email: string): string | null {
  const at = email.lastIndexOf("@");
  if (at < 1) return null;
  const fix = DOMAIN_TYPOS[email.slice(at + 1).toLowerCase()];
  return fix ? `${email.slice(0, at)}@${fix}` : null;
}

/** Markup in a note is never needed and is a common probe; so are link-stuffed notes. */
const MARKUP = /<\s*\/?\s*[a-z!?]/i;
const LINK = /\bhttps?:\/\/|\bwww\./gi;
export const CONTACT_MAX_LINKS = 2;

/** Error keys are Turkish messages (translated on the client). */
export const contactSchema = z.object({
  fullName: z
    .string()
    .max(200, "Ad soyad en fazla 80 karakter olabilir.")
    .transform((v) => v.replace(INVISIBLE, "").replace(/\s+/g, " ").trim())
    .pipe(
      z
        .string()
        .min(1, "Adınızı ve soyadınızı yazın.")
        .max(CONTACT_LIMITS.name, "Ad soyad en fazla 80 karakter olabilir.")
        .regex(NAME_PATTERN, "Ad soyad yalnızca harf içermeli.")
        .refine((v) => v.split(" ").filter((w) => /\p{L}{2,}/u.test(w)).length >= 2, "Adınızı ve soyadınızı birlikte yazın."),
    ),
  email: z
    .string()
    .max(300, "E-posta adresi çok uzun.")
    .transform((v) => v.replace(INVISIBLE, "").trim().toLowerCase())
    .pipe(
      z
        .string()
        .min(1, "E-posta adresinizi yazın.")
        .max(CONTACT_LIMITS.email, "E-posta adresi çok uzun.")
        .refine((v) => z.email().safeParse(v).success && isPlausibleEmail(v), "Geçerli bir e-posta adresi yazın."),
    ),
  /** Optional; any common format, stored as digits with country code. */
  phone: z
    .string()
    .max(40)
    .nullish()
    .transform((v, ctx) => {
      if (!v || !v.trim()) return null;
      const phone = normalisePhone(v);
      if (!phone || !isPlausiblePhone(phone)) ctx.addIssue({ code: "custom", message: "Geçerli bir telefon numarası yazın." });
      return phone;
    }),
  note: z
    .string()
    .max(CONTACT_LIMITS.note * 2, "Not en fazla 2000 karakter olabilir.")
    .nullish()
    .transform((v) => (v ? v.replace(/\r\n?/g, "\n").replace(INVISIBLE, "").trim() : ""))
    .pipe(
      z
        .string()
        .max(CONTACT_LIMITS.note, "Not en fazla 2000 karakter olabilir.")
        .refine((v) => !CONTROL.test(v), "Not geçersiz karakterler içeriyor.")
        .refine((v) => !MARKUP.test(v), "Not HTML ya da kod içeremez.")
        .refine((v) => (v.match(LINK)?.length ?? 0) <= CONTACT_MAX_LINKS, "Not en fazla 2 bağlantı içerebilir.")
        .transform((v) => (v ? v : null)),
    ),
  consent: z.literal(true, { message: "Devam etmek için bilgilendirme kutusunu işaretleyin." }),
  /** Which page the form was on (e.g. "home", "davetiye"). */
  source: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .nullish()
    .catch(null),
  /** Honeypot: people never fill this hidden field. */
  website: z.string().max(200).optional(),
  /** When the form was shown (ms since epoch); instant submits are bots. */
  shownAt: z.number().int().optional(),
});

export type ContactInput = z.input<typeof contactSchema>;

export type ContactField = "fullName" | "email" | "phone" | "note" | "consent";
const FIELDS: readonly ContactField[] = ["fullName", "email", "phone", "note", "consent"];

/** First problem per field (Turkish message keys), for the form; empty when valid. */
export function contactFieldErrors(input: unknown): Partial<Record<ContactField, string>> {
  const res = contactSchema.safeParse(input);
  if (res.success) return {};
  const out: Partial<Record<ContactField, string>> = {};
  for (const issue of res.error.issues) {
    const key = issue.path[0] as ContactField;
    if (FIELDS.includes(key) && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** Bots fill the hidden field or submit within a second or two. */
export function looksAutomated(input: { website?: string; shownAt?: number }, now = Date.now()): boolean {
  if (input.website && input.website.trim()) return true;
  if (typeof input.shownAt === "number" && now - input.shownAt < 2500) return true;
  return false;
}
