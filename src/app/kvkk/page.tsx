import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { BrandLogo } from "@/components/brand/BrandMark";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { BRAND } from "@/lib/brand";
import { getServerT } from "@/lib/i18n/server";
import { COMPANY, KVKK } from "@/lib/legal/kvkk";
import { socialDefaults } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getServerT();
  const doc = KVKK[lang];
  return {
    title: doc.title,
    alternates: { canonical: "/kvkk" },
    openGraph: { ...socialDefaults(lang).openGraph, url: "/kvkk", title: `${doc.title} · ${BRAND.name}` },
    twitter: { ...socialDefaults(lang).twitter },
    description: doc.lead,
  };
}

/** KVKK privacy notice and cookie notice; linked from the contact form's consent box. */
export default async function KvkkPage() {
  const { t, lang } = await getServerT();
  const doc = KVKK[lang];
  const updated = new Date(`${COMPANY.updated}T12:00:00Z`).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="min-h-dvh bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="flex items-center gap-2" aria-label={BRAND.name}>
            <BrandLogo className="text-base" markClassName="h-7 w-7" />
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link href="/" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-stone-600 hover:bg-white">
              <ArrowLeft className="h-4 w-4" /> {t("Ana sayfa")}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-14 sm:py-20">
        <h1 className="font-brand text-4xl leading-tight sm:text-5xl">{doc.title}</h1>
        <p className="mt-3 text-sm text-stone-500">
          {doc.updatedLabel}: {updated}
        </p>
        <p className="mt-6 text-[17px] leading-relaxed text-stone-600">{doc.lead}</p>
        {doc.note && <p className="mt-4 rounded-xl bg-stone-100 px-4 py-3 text-sm text-stone-600">{doc.note}</p>}

        <nav aria-label={doc.title} className="mt-10 border-t border-stone-200 pt-6">
          <ol className="grid gap-x-8 gap-y-1.5 text-sm sm:grid-cols-2">
            {doc.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-stone-600 hover:text-stone-900">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {doc.sections.map((s) => (
          <section key={s.id} id={s.id} className="mt-12 scroll-mt-8">
            <h2 className="text-xl font-medium">{s.title}</h2>
            <div className="mt-4 space-y-4 leading-relaxed text-stone-700">
              {s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
              {s.bullets && (
                <ul className="list-disc space-y-2 pl-5 marker:text-stone-400">
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {s.table && (
                <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-stone-100 text-stone-600">
                      <tr>
                        {s.table.head.map((h) => (
                          <th key={h} scope="col" className="px-4 py-2.5 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.table.rows.map((row) => (
                        <tr key={row[0]} className="border-t border-stone-200 align-top">
                          {row.map((cell, i) => (
                            <td key={i} className={`px-4 py-2.5 ${i === 0 ? "whitespace-nowrap font-mono text-[13px]" : ""}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {s.after?.map((p) => <p key={p}>{p}</p>)}
            </div>
          </section>
        ))}
      </main>

      <footer className="border-t border-stone-200/70">
        <p className="mx-auto flex max-w-6xl gap-6 px-6 py-8 text-[11px] text-stone-500">
          <Link href="/iletisim?kaynak=kvkk" className="hover:text-stone-800">
            {t("İletişim")}
          </Link>
          <Link href="/fotograf-kaynaklari" className="hover:text-stone-800">
            {t("Fotoğraf kaynakları")}
          </Link>
        </p>
      </footer>
    </div>
  );
}
