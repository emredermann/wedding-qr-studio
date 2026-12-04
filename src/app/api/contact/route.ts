import { after, type NextRequest } from "next/server";

import { handleRouteError, jsonError, jsonOk, parseJsonBody } from "@/lib/api/http";
import { isCrossSite } from "@/lib/api/same-origin";
import { emailDomainAcceptsMail } from "@/lib/contact/email-domain";
import { sendContactEmails } from "@/lib/contact/mail";
import { contactSchema, looksAutomated } from "@/lib/contact/schema";
import { getServerLang } from "@/lib/i18n/server";
import { rateLimit } from "@/lib/rate-limit";
import { getAdminDb } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * POST /api/contact — saves a "contact us" request (name, email, optional
 * phone and note, consent). Public; rate limited per IP; no IP is stored.
 * Once saved, a confirmation goes to the person and a notification to the
 * team (after the response, when email is set up — see lib/contact/mail.ts).
 *
 * Defences, in order: same-origin check, per-IP rate limit, JSON-only body
 * with a size cap, strict schema (names letters only, plausible email and
 * phone, no markup / control characters in the note), honeypot + timing,
 * the email's domain must accept mail, and at most 3 requests per address a
 * day (so the confirmation email cannot be used to flood someone's inbox).
 * The insert is a parameterised PostgREST call (no SQL is built from input),
 * the table is RLS-locked to the service role and has its own CHECKs, and
 * emails escape everything they show.
 */
const PER_EMAIL_PER_DAY = 3;
export async function POST(request: NextRequest) {
  try {
    if (isCrossSite(request.headers)) return jsonError(403, "FORBIDDEN", "Bu istek kabul edilmedi.");
    const limited = await rateLimit(request, "contact", 5, 3600);
    if (limited) return limited;
    const parsed = await parseJsonBody(request, contactSchema, 16 * 1024);
    if (!parsed.ok) return parsed.response;
    const input = parsed.data;
    // Pretend success to bots so they do not retry with variations.
    if (looksAutomated(input)) return jsonOk({ ok: true });

    if (!(await emailDomainAcceptsMail(input.email))) {
      const message = "Bu e-posta adresine mail gönderilemiyor. Adresi kontrol edin.";
      return jsonError(400, "VALIDATION_ERROR", message, { email: [message] });
    }

    const db = getAdminDb();
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count: recent } = await db
      .from("contact_requests")
      .select("id", { count: "exact", head: true })
      .eq("email", input.email)
      .gte("created_at", since);
    if ((recent ?? 0) >= PER_EMAIL_PER_DAY) {
      return jsonError(429, "RATE_LIMITED", "Bu e-posta adresinden bugün yeterince talep aldık. Ekibimiz size en kısa sürede dönecek.");
    }

    const lang = await getServerLang();
    const { error } = await db
      .from("contact_requests")
      .insert({
        full_name: input.fullName,
        email: input.email,
        phone: input.phone,
        note: input.note,
        lang,
        source: input.source ?? null,
        consent_at: new Date().toISOString(),
      });
    if (error) {
      if (error.code === "42P01" || /contact_requests/.test(error.message)) {
        return jsonError(503, "CONTACT_NOT_SET_UP", "İletişim formu henüz kurulmamış. Lütfen daha sonra tekrar deneyin.");
      }
      throw new Error(error.message);
    }
    // One confirmation per address a day; the team hears about every request.
    const firstToday = (recent ?? 0) === 0;
    after(() =>
      sendContactEmails(
        { fullName: input.fullName, email: input.email, phone: input.phone, note: input.note, source: input.source ?? null, lang },
        { confirm: firstToday },
      ),
    );
    return jsonOk({ ok: true }, 201);
  } catch (error) {
    return handleRouteError("contact:post", error);
  }
}
