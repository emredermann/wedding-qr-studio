import { ArrowLeft, Code2, HeartHandshake, ScanEye, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { BrandLogo } from "@/components/brand/BrandMark";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { BRAND } from "@/lib/brand";
import { getServerT } from "@/lib/i18n/server";
import type { MsgKey } from "@/lib/i18n/translate";
import { landingPhoto } from "@/lib/landing-photos";
import { socialDefaults } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getServerT();
  return {
    title: t("Hakkımızda"),
    alternates: { canonical: "/hakkimizda" },
    openGraph: { ...socialDefaults(lang).openGraph, url: "/hakkimizda", title: `${t("Hakkımızda")} · ${BRAND.name}` },
    twitter: { ...socialDefaults(lang).twitter },
    description: t("{brand}’yı, en özel günlerin anıları dağılıp kaybolmasın diye kuran ürün ve geliştirme ekibiyle tanışın.", { brand: BRAND.name }),
  };
}

const PRINCIPLES: Array<{ icon: typeof Code2; title: MsgKey; text: MsgKey }> = [
  {
    icon: Code2,
    title: "Her parçasını kendimiz yapıyoruz",
    text: "Tasarımdan yazılıma, altyapıdan destek hattına kadar Mira’nın her parçası ekibimizin elinden çıkıyor. Bir sorun olduğunda topu kimseye atmıyor, çözene kadar başında duruyoruz.",
  },
  {
    icon: ScanEye,
    title: "Detaylara düşkünüz",
    text: "QR kartın kâğıt dokusundan, zayıf salon internetinde bile yarıda kalmayan yüklemeye kadar her ayrıntıyı tek tek deniyoruz. Misafiriniz hiçbir şey düşünmeden kullanabilsin diye.",
  },
  {
    icon: ShieldCheck,
    title: "Anılarınız sizindir",
    text: "Fotoğraf ve videolarınız kendi Google Drive’ınızda durur; onları kopyalamıyor, kimseyle paylaşmıyoruz. Güvenliği sonradan eklenen bir özellik değil, işin başlangıç noktası olarak görüyoruz.",
  },
  {
    icon: HeartHandshake,
    title: "Gerçekten yanınızdayız",
    text: "Kurulumu sizinle birlikte yapıyor, etkinlik gününe kadar sorularınızı yanıtlıyoruz. Karşınızda bir bilet numarası değil, sizi ve etkinliğinizi tanıyan bir ekip bulursunuz.",
  },
];

/** "About us": who builds Mira and how the team works. */
export default async function AboutPage() {
  const { t } = await getServerT();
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

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-sm text-stone-500">{t("Hakkımızda")}</p>
            <h1 className="mt-3 font-brand text-5xl leading-[1.04] sm:text-6xl">{t("Mira’nın arkasındaki ekip")}</h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-stone-600">
              {t("Her etkinlikten sonra aynı soru sorulur: “Fotoğrafları kim atacaktı?” Kareler onlarca telefona, onlarca sohbete dağılır; en güzel anlar çoğu zaman hiç geri gelmez.")}
            </p>
            <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-stone-600">
              {t("Mira’yı bu dağınıklığı toplamak için kurduk. Biz, işini severek yapan bir ürün ve yazılım ekibiyiz. Teknolojiyi görünmez kılmayı, size yalnızca anıların kalmasını önemsiyoruz.")}
            </p>
          </div>
          <figure className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-stone-200">
            <Image src={landingPhoto("08.jpg")} alt={t("Bir buket üzerinde özenle çalışan eller")} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" priority />
          </figure>
        </section>

        <section className="border-t border-stone-200/70 bg-white">
          <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
            <h2 className="max-w-2xl font-brand text-4xl leading-tight">{t("Nasıl çalışıyoruz")}</h2>
            <ul className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {PRINCIPLES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="border-t border-stone-300/70 pt-6">
                  <Icon className="h-5 w-5 text-stone-500" strokeWidth={1.5} aria-hidden />
                  <h3 className="mt-4 text-[19px] font-medium">{t(title)}</h3>
                  <p className="mt-2 leading-relaxed text-stone-600">{t(text)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
          <div className="max-w-3xl">
            <p className="font-brand text-3xl leading-snug sm:text-4xl">
              {t("Her yeni etkinlik bizim için de bir ilk. Mira’yı her gün biraz daha iyi yapmak için çalışıyor, sizden gelen her fikri dikkatle dinliyoruz.")}
            </p>
            <p className="mt-6 text-stone-600">{t("Etkinliğinizi konuşmak için sabırsızlanıyoruz.")}</p>
            <Link
              href="/iletisim?kaynak=hakkimizda"
              className="mt-8 inline-flex items-center rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white outline-3 outline-offset-2 outline-transparent transition hover:bg-stone-700 focus-visible:outline-stone-900"
            >
              {t("Bizimle tanışın")}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200/70">
        <p className="mx-auto max-w-6xl px-6 py-8 text-[11px] text-stone-500">
          <Link href="/fotograf-kaynaklari" className="hover:text-stone-800">
            {t("Fotoğraf kaynakları")}
          </Link>
        </p>
      </footer>
    </div>
  );
}
