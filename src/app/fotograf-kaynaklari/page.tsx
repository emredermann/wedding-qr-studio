import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { BrandLogo } from "@/components/brand/BrandMark";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { BRAND } from "@/lib/brand";
import { getServerT } from "@/lib/i18n/server";
import { LANDING_PHOTOS } from "@/lib/landing-photos";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerT();
  return {
    title: t("Fotoğraf kaynakları"),
    alternates: { canonical: "/fotograf-kaynaklari" },
    robots: { index: false },
  };
}

/** Credits for the openly licensed photographs on the landing page (CC BY / CC BY-SA require them). */
export default async function PhotoCreditsPage() {
  const { t } = await getServerT();
  return (
    <div className="min-h-dvh bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200/70">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-4">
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
      <main className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="font-brand text-4xl leading-tight">{t("Fotoğraf kaynakları")}</h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-600">
          {t("Ana sayfadaki ve örnek ekranlardaki fotoğraflar Wikimedia Commons'tan, açık lisanslarla kullanılmıştır.")}
        </p>
        <ul className="mt-8 divide-y divide-stone-200 border-y border-stone-200 text-sm">
          {LANDING_PHOTOS.map((c) => (
            <li key={c.file} className="flex items-baseline justify-between gap-4 py-3">
              <a href={c.page} className="underline decoration-stone-300 underline-offset-2 hover:decoration-stone-600" rel="noopener noreferrer" target="_blank">
                {c.author}
              </a>
              <span className="shrink-0 text-stone-500">{c.license}</span>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
