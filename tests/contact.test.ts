import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { contactConfirmationEmail, contactNotificationEmail, escapeHtml, greetingName } from "../src/lib/contact/emails.ts";
import { isCrossSite } from "../src/lib/api/same-origin.ts";
import { contactFieldErrors, contactSchema, isPlausibleEmail, looksAutomated, suggestEmailFix } from "../src/lib/contact/schema.ts";
import { csvCell } from "../src/lib/csv.ts";
import { formatPhone, isPlausiblePhone, normalisePhone } from "../src/lib/phone.ts";

describe("contact form", () => {
  it("cleans a valid request", () => {
    const r = contactSchema.parse({ fullName: "  Ayşe   Yılmaz ", email: " Ayse@Example.COM ", phone: "0532 123 45 67", note: "  Haziranda düğün ", consent: true, source: "ana-sayfa" });
    assert.deepEqual(
      { fullName: r.fullName, email: r.email, phone: r.phone, note: r.note, source: r.source },
      { fullName: "Ayşe Yılmaz", email: "ayse@example.com", phone: "905321234567", note: "Haziranda düğün", source: "ana-sayfa" },
    );
    assert.equal(contactSchema.parse({ fullName: "Can Demir", email: "c@d.co", phone: "", consent: true }).phone, null);
  });

  it("rejects a bad email, a bad phone and a missing consent", () => {
    const fields = (body: unknown) => {
      const res = contactSchema.safeParse(body);
      return res.success ? [] : res.error.issues.map((i) => String(i.path[0])).sort();
    };
    assert.deepEqual(fields({ fullName: "A", email: "x@", phone: "12", consent: false }), ["consent", "email", "fullName", "phone"]);
  });

  it("accepts real names in any language and rejects code-like input", () => {
    const base = { email: "a@b.co", consent: true };
    for (const ok of ["Ayşe Yılmaz", "Mary-Jane O’Neil", "Jean-Luc Picard", "Çağrı Öztürk", "José María Aznar", "Ali Veli Jr."]) {
      assert.deepEqual(contactFieldErrors({ ...base, fullName: ok }), {}, ok);
    }
    for (const bad of ["Robert'); DROP TABLE contact_requests;--", "<script>alert(1)</script> X", "Ali 123 Veli", "admin' OR '1'='1", "Ayşe"]) {
      assert.ok(contactFieldErrors({ ...base, fullName: bad }).fullName, bad);
    }
  });

  it("strips invisible characters and refuses control characters", () => {
    const r = contactSchema.parse({ fullName: "Ayşe\u202E Yıl\u200Bmaz", email: "\uFEFFa@b.co", note: "satır 1\r\nsatır 2\u2066", consent: true });
    assert.equal(r.fullName, "Ayşe Yılmaz");
    assert.equal(r.email, "a@b.co");
    assert.equal(r.note, "satır 1\nsatır 2");
    assert.equal(contactFieldErrors({ fullName: "Ayşe Yılmaz", email: "a@b.co", note: "a\u0000b\u001b[31m", consent: true }).note, "Not geçersiz karakterler içeriyor.");
    assert.equal(contactFieldErrors({ fullName: "Ayşe Yılmaz", email: "a@b.co", note: "x".repeat(2001), consent: true }).note, "Not en fazla 2000 karakter olabilir.");
    assert.equal(contactFieldErrors({ fullName: "Ayşe Yılmaz", email: "x' OR 1=1--@b.co", consent: true }).email, "Geçerli bir e-posta adresi yazın.");
  });

  it("spots bots by the honeypot and by instant submits", () => {
    assert.equal(looksAutomated({ website: "http://spam" }), true);
    assert.equal(looksAutomated({ shownAt: 1000 }, 2000), true);
    assert.equal(looksAutomated({ website: "", shownAt: 1000 }, 9000), false);
  });

  it("neutralises spreadsheet formulas even when the cell needs quotes", () => {
    assert.equal(csvCell('=HYPERLINK("http://evil","tıkla")'), `"'=HYPERLINK(""http://evil"",""tıkla"")"`);
    assert.equal(csvCell("@SUM(A1)"), "'@SUM(A1)");
    assert.equal(csvCell("+90 532"), "'+90 532");
    assert.equal(csvCell("Aile; yakın"), '"Aile; yakın"');
    assert.equal(csvCell("Ayşe Yılmaz"), "Ayşe Yılmaz");
  });

  it("normalises phone numbers", () => {
    assert.equal(normalisePhone("+90 (532) 123-45-67"), "905321234567");
    assert.equal(normalisePhone("0044 20 7123 4567"), "442071234567");
    assert.equal(formatPhone("905321234567"), "+90 532 123 45 67");
  });
});

describe("contact emails", () => {
  it("confirms in the person's language, greeting them by first name", () => {
    const tr = contactConfirmationEmail({ fullName: "Ayşe Yılmaz", lang: "tr" });
    assert.equal(tr.subject, "Talebinizi aldık");
    assert.match(tr.text, /^Güzel bir başlangıç\n\nMerhaba Ayşe,\n\nMira’yı tercih ettiğiniz için teşekkür ederiz\. Bilgileriniz bize ulaştı\./);
    assert.match(tr.text, /Saygılarımızla,\nMira Ekibi\n$/);
    assert.match(tr.html, /lang="tr"/);
    const en = contactConfirmationEmail({ fullName: "John Smith", lang: "en" });
    assert.match(en.text, /^A beautiful beginning\n\nHello John,/);
  });

  it("writes the greeting name in natural case", () => {
    assert.equal(greetingName("TEST TESTER", "tr"), "Test");
    assert.equal(greetingName("İREM KAYA", "tr"), "İrem");
    assert.equal(greetingName("ışıl", "tr"), "Işıl");
    assert.equal(greetingName("MARY-JANE O’NEIL", "en"), "Mary-Jane");
    assert.equal(greetingName("McKenzie Lee", "en"), "McKenzie");
  });

  it("tells the team everything and escapes what people typed", () => {
    const n = contactNotificationEmail({ fullName: "Can Demir", email: "can@example.com", phone: "905321234567", note: "<b>Haziran</b> & 120 kişi", source: "hizmet", lang: "tr" });
    assert.equal(n.subject, "Yeni iletişim talebi: Can Demir");
    assert.match(n.text, /Telefon: \+90 532 123 45 67/);
    assert.match(n.text, /Kaynak: hizmet/);
    assert.match(n.html, /&lt;b&gt;Haziran&lt;\/b&gt; &amp; 120 kişi/);
    assert.doesNotMatch(n.html, /<b>Haziran/);
    assert.equal(escapeHtml(`"'`), "&quot;&#39;");
  });
});

describe("contact form hardening", () => {
  const base = { fullName: "Ayşe Yılmaz", email: "ayse@example.com", consent: true };

  it("accepts real email addresses and rejects odd ones", () => {
    for (const ok of ["ayse@gmail.com", "a.b+mira@sub.example.com.tr", "x_y@ornek.co"]) assert.ok(isPlausibleEmail(ok), ok);
    for (const bad of ["a..b@x.com", ".a@x.com", "a.@x.com", "a@x", "a@x.c", "a@-x.com", "a@x-.com", "a@x.123", "a@@x.com", "a@x..com", "\"a\"@x.com"]) {
      assert.ok(!isPlausibleEmail(bad), bad);
      assert.equal(contactFieldErrors({ ...base, email: bad }).email, "Geçerli bir e-posta adresi yazın.", bad);
    }
  });

  it("suggests the intended domain for common typos", () => {
    assert.equal(suggestEmailFix("ayse@gmial.com"), "ayse@gmail.com");
    assert.equal(suggestEmailFix("ayse@hotmail.con"), "ayse@hotmail.com");
    assert.equal(suggestEmailFix("ayse@gmail.com"), null);
    assert.equal(suggestEmailFix("ayse"), null);
  });

  it("accepts real phone numbers and rejects fillers", () => {
    for (const ok of ["905376080369", "902121234567", "908501234567", "442071234567", "14155550123"]) assert.ok(isPlausiblePhone(ok), ok);
    for (const bad of ["901234567890", "90537608036", "905555555555", "901111111111", "4411111111", "0123456789"]) assert.ok(!isPlausiblePhone(bad), bad);
    assert.equal(contactFieldErrors({ ...base, phone: "0555 555 55 55" }).phone, "Geçerli bir telefon numarası yazın.");
    assert.equal(contactFieldErrors({ ...base, phone: "0137 608 03 69" }).phone, "Geçerli bir telefon numarası yazın.");
    assert.deepEqual(contactFieldErrors({ ...base, phone: "0537 608 03 69" }), {});
  });

  it("refuses markup and link-stuffed notes, keeps ordinary text", () => {
    assert.equal(contactFieldErrors({ ...base, note: "<script>alert(1)</script>" }).note, "Not HTML ya da kod içeremez.");
    assert.equal(contactFieldErrors({ ...base, note: "merhaba <img src=x onerror=alert(1)>" }).note, "Not HTML ya da kod içeremez.");
    assert.equal(contactFieldErrors({ ...base, note: "https://a.com https://b.com www.c.com" }).note, "Not en fazla 2 bağlantı içerebilir.");
    for (const ok of ["Fiyat < 5000 TL olsun <3", "Davetiyemiz: https://ornek.com", "'; DROP TABLE contact_requests; -- sadece meraktan"]) {
      assert.deepEqual(contactFieldErrors({ ...base, note: ok }), {}, ok);
    }
  });

  it("rejects requests sent from another site", () => {
    const h = (init: Record<string, string>) => new Headers(init);
    assert.equal(isCrossSite(h({ host: "miraguest.com", origin: "https://miraguest.com" })), false);
    assert.equal(isCrossSite(h({ host: "x.vercel.app", origin: "https://miraguest.com" }), "https://miraguest.com"), false);
    assert.equal(isCrossSite(h({ host: "miraguest.com", origin: "https://evil.example" })), true);
    assert.equal(isCrossSite(h({ host: "miraguest.com", origin: "null" })), true);
    assert.equal(isCrossSite(h({ host: "miraguest.com", "sec-fetch-site": "cross-site" })), true);
    assert.equal(isCrossSite(h({ host: "miraguest.com" })), false);
  });
});
