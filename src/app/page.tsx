import {
  BookOpen,
  Briefcase,
  Check,
  Clapperboard,
  FileBarChart,
  Frame,
  GraduationCap,
  HardDrive,
  Heart,
  ListChecks,
  Minus,
  PartyPopper,
  Plus,
  ScanLine,
  Smartphone,
  Timer,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/brand/BrandMark";
import { HeroFlyThrough } from "@/components/landing/HeroFlyThrough";
import { InviteIllustration, SeatingIllustration } from "@/components/landing/InviteVisuals";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { BRAND } from "@/lib/brand";
import { THEMES, type ThemeId } from "@/lib/event-presets";
import { getServerT } from "@/lib/i18n/server";
import { siteUrl, socialDefaults } from "@/lib/site";
import type { MsgKey, Vars } from "@/lib/i18n/translate";

type T = (key: MsgKey, vars?: Vars) => string;

/* ------------------------------------------------------------------ content */

const NAV: Array<{ href: string; label: MsgKey }> = [
  { href: "#nasil-calisir", label: "Nasıl çalışır" },
  { href: "#etkinlikler", label: "Etkinlikler" },
  { href: "#davetiye", label: "Davetiye" },
  { href: "#ozellikler", label: "Özellikler" },
  { href: "#karsilastirma", label: "Karşılaştırma" },
  { href: "#paketler", label: "Paketler" },
  { href: "#sss", label: "Sorular" },
  { href: "/iletisim?kaynak=menu", label: "İletişim" },
];

const STEPS: Array<{ title: MsgKey; text: MsgKey }> = [
  { title: "Etkinliğinizi kurun", text: "Türünü seçin; tema, görevler ve etkinlik akışı hazır gelsin. QR kartlarınızı birkaç dakikada tasarlayıp yazdırın." },
  { title: "Misafirler okutur, paylaşır", text: "Kartı telefonun kamerasıyla okuturlar; görevlere katılır, fotoğraf, video ve mesajlarını bırakırlar." },
  { title: "Anılar sizde kalır", text: "Her kare orijinal kalitede Google Drive’ınıza ulaşır. Ardından öne çıkanlar videosu, fotokitap ve katılım raporu hazır." },
];

const CALLOUTS: Array<{ icon: typeof Smartphone; title: MsgKey; text: MsgKey }> = [
  { icon: Smartphone, title: "Uygulama yok", text: "İndirme, üyelik, şifre… Hiçbiri gerekmez." },
  { icon: ScanLine, title: "Her telefonda", text: "iPhone ya da Android; telefonun kendi kamerası yeterli." },
  { icon: Timer, title: "Birkaç saniye", text: "Okut, seç, gönder. Bu kadar." },
  { icon: HardDrive, title: "Sizin Drive’ınız", text: "Dosyalar kendi Google hesabınızda; dilediğiniz an indirin." },
];

/**
 * Tonal stand-ins for guest photographs: the light of each kind of evening,
 * not illustrations. Swap for real event photos when they are available.
 */
const PHOTO = {
  candle:
    "radial-gradient(38% 34% at 34% 42%, rgba(244,206,166,0.95) 0%, transparent 72%), radial-gradient(22% 20% at 72% 28%, rgba(255,233,196,0.8) 0%, transparent 70%), linear-gradient(172deg, #7a5442 0%, #3a2620 62%, #1d1411 100%)",
  dusk: "radial-gradient(60% 38% at 50% 18%, rgba(250,222,176,0.9) 0%, transparent 70%), linear-gradient(180deg, #d1a275 0%, #8f765c 46%, #3f3d31 100%)",
  dance:
    "radial-gradient(16% 16% at 24% 30%, rgba(255,214,150,0.85) 0%, transparent 70%), radial-gradient(12% 12% at 72% 22%, rgba(255,236,206,0.75) 0%, transparent 70%), radial-gradient(48% 40% at 50% 92%, rgba(120,92,80,0.7) 0%, transparent 70%), linear-gradient(180deg, #2c2a31 0%, #131316 100%)",
  dress: "radial-gradient(40% 56% at 52% 62%, rgba(248,245,240,0.95) 0%, transparent 72%), linear-gradient(180deg, #d8d4cc 0%, #9f978a 100%)",
  flowers:
    "radial-gradient(26% 26% at 38% 60%, rgba(229,170,152,0.95) 0%, transparent 70%), radial-gradient(22% 22% at 64% 54%, rgba(242,214,194,0.9) 0%, transparent 70%), linear-gradient(180deg, #8a8e77 0%, #474c3c 100%)",
  flame: "radial-gradient(14% 20% at 50% 44%, rgba(255,226,168,0.95) 0%, transparent 70%), radial-gradient(50% 40% at 50% 60%, rgba(140,84,52,0.55) 0%, transparent 72%), linear-gradient(180deg, #33251d 0%, #120e0c 100%)",
  sea: "linear-gradient(180deg, #a3b2bf 0%, #d7c4ab 54%, #5e5a52 100%)",
  portrait: "radial-gradient(32% 44% at 50% 44%, rgba(217,180,154,0.95) 0%, transparent 72%), linear-gradient(180deg, #5d6266 0%, #2b2e30 100%)",
  stage:
    "radial-gradient(70% 46% at 50% 0%, rgba(206,214,230,0.75) 0%, transparent 70%), radial-gradient(30% 22% at 50% 88%, rgba(70,80,104,0.8) 0%, transparent 70%), linear-gradient(180deg, #2a3040 0%, #12151d 100%)",
  party:
    "radial-gradient(18% 18% at 22% 26%, rgba(255,205,140,0.85) 0%, transparent 70%), radial-gradient(14% 14% at 76% 34%, rgba(240,170,150,0.7) 0%, transparent 70%), linear-gradient(170deg, #3a2a2e 0%, #6e4436 60%, #a8694a 100%)",
} as const;

/** The contact sheet in the hero: newest first, as they arrive in the Drive folder. */
const SHEET: Array<{ art: string; by: string; frame: number }> = [
  { art: PHOTO.dance, by: "Ayşe", frame: 128 },
  { art: PHOTO.candle, by: "Mert", frame: 127 },
  { art: PHOTO.dress, by: "Zeynep", frame: 126 },
  { art: PHOTO.flowers, by: "Selin", frame: 125 },
  { art: PHOTO.flame, by: "Can", frame: 124 },
  { art: PHOTO.dusk, by: "Deniz", frame: 123 },
  { art: PHOTO.portrait, by: "Ece", frame: 122 },
  { art: PHOTO.sea, by: "Baran", frame: 121 },
  { art: PHOTO.party, by: "Nil", frame: 120 },
];

interface Occasion {
  icon: typeof Heart;
  theme: ThemeId;
  title: MsgKey;
  text: MsgKey;
  chips: MsgKey[];
  sample: string;
  date: string;
  /** CSS background standing in for a guest photo (see PHOTO). */
  art: string;
  module: { eyebrow: MsgKey; line: string | MsgKey; chip: string; translate?: boolean };
}

const OCCASIONS: Occasion[] = [
  {
    icon: Heart,
    theme: "elegant",
    title: "Düğün & Nişan",
    text: "Gecenin akışı, sesli anı defteri ve zarif masa kartları. Her misafirin karesi tek bir albümde buluşur.",
    chips: ["Gecenin Akışı", "Anı Defteri", "Zarif kartlar"],
    sample: "Elif & Can",
    date: "12 · 09 · 2026",
    art: PHOTO.candle,
    module: { eyebrow: "Gecenin Akışı", line: "İlk dans", chip: "21:00", translate: true },
  },
  {
    icon: Briefcase,
    theme: "corporate",
    title: "Kurumsal & Konferans",
    text: "Katılımcılar oturumlardan kareler paylaşır; görevler etkileşimi artırır, canlı ekran salonu bir araya getirir.",
    chips: ["Görevler", "Etkinlik Akışı", "Canlı ekran"],
    sample: "Atlas Summit ’26",
    date: "04 · 03 · 2026",
    art: PHOTO.stage,
    module: { eyebrow: "Görevler", line: "Konuşmacıyla bir kare", chip: "2/3", translate: true },
  },
  {
    icon: PartyPopper,
    theme: "night",
    title: "Doğum günü & Özel davet",
    text: "Gece teması, eğlenceli fotoğraf görevleri ve kalplerle öne çıkan en sevilen kareler.",
    chips: ["Görevler", "Gece teması", "En sevilenler"],
    sample: "Deniz 30",
    date: "21 · 06 · 2026",
    art: PHOTO.party,
    module: { eyebrow: "Liderlik tablosu", line: "1. Ayşe", chip: "3/3" },
  },
  {
    icon: GraduationCap,
    theme: "minimal",
    title: "Festival & Mezuniyet",
    text: "Yüzlerce misafir, tek QR. Herkesin karesi orijinal kalitede tek bir albümde toplanır.",
    chips: ["Canlı ekran", "Sınırsız misafir", "Orijinal kalite"],
    sample: "Mezuniyet 2026",
    date: "28 · 06 · 2026",
    art: PHOTO.dusk,
    module: { eyebrow: "Canlı ekran", line: "Yeni kareler salonda", chip: "128" },
  },
];

const AFTER_EVENT: Array<{ icon: typeof Heart; title: MsgKey; text: MsgKey }> = [
  { icon: Clapperboard, title: "Öne çıkanlar videosu", text: "En çok kalp alan karelerden müziksiz, dikey ya da yatay kısa bir video; tek dokunuşla." },
  { icon: FileBarChart, title: "Katılım raporu", text: "Kaç misafir, kaç kare, en yoğun saatler, görevler ve en sevilenler; tek sayfalık PDF." },
  { icon: Frame, title: "Paylaşım çerçeveleri", text: "Kareler etkinlik adınızla çerçevelenerek paylaşılır; orijinaller Drive’da olduğu gibi kalır." },
  { icon: BookOpen, title: "Fotokitap", text: "Seçtiğiniz karelerden kapaklı, baskıya hazır bir PDF albüm; dilediğiniz matbaada bastırın." },
];

const GUEST_JOURNEY: Array<{ title: MsgKey; text: MsgKey }> = [
  { title: "Kartı fark eder", text: "Masada, girişte ya da sahnede; etkinliğinizin havasında bir kart ve tek cümlelik bir davet." },
  { title: "Kodu okutur", text: "Kamerayı karta tutması yeterli; etkinliğinizin sayfası kendi teması ve logonuzla tek dokunuşla açılır." },
  { title: "Adını yazar", text: "Üyelik yok. Sadece hangi karenin kimden geldiğini bilesiniz diye bir isim." },
  { title: "Bir göreve katılır", text: "“Ekiple bir grup fotoğrafı” gibi küçük görevler; tamamladıkça liderlik tablosunda yükselir." },
  { title: "Paylaşır", text: "Galeriden seçer ya da o an çeker: fotoğraf, video, sesli ya da görüntülü bir mesaj." },
  { title: "Albümün tadını çıkarır", text: "Diğer misafirlerin karelerine göz atar, sevdiklerine kalp bırakır, çerçeveli bir kopyasını paylaşır." },
];

const CARD_OPTIONS: Array<{ title: MsgKey; text: MsgKey; note: MsgKey }> = [
  { title: "Kart atölyesi", text: "On şablon; etkinlik türünüze göre önerilenler önde. Rengi, çerçeveyi ve yazıyı seçin, önizleme anında güncellenir.", note: "Panelde" },
  { title: "Masaya özel QR", text: "Her masanın kartı kendi QR’ını taşır; yüklemeler masa numarasıyla gelir, galeri masaya göre süzülür.", note: "İsteğe bağlı" },
  { title: "Giriş panosu", text: "Kapıya ya da sahneye tek, büyük bir QR; misafirler daha içeri girmeden paylaşmaya başlar.", note: "A4 · A3 · 50×70" },
  { title: "Baskıya hazır", text: "A6, A5 ya da bir A4’e dört kart; 300 DPI. İsterseniz yalnızca QR’ı indirip kendi davetiyenize yerleştirin.", note: "PNG · PDF" },
];

const FEATURES: Array<{ title: MsgKey; text: MsgKey }> = [
  { title: "Orijinal kalite", text: "Hiçbir kare sıkıştırılmaz. Tüm albümü tek dokunuşla indirin." },
  { title: "Videolar da", text: "Fotoğrafların yanında videolar da tam çözünürlükte gelir." },
  { title: "Canlı ekran", text: "Yeni kareler ve mesajlar, salondaki ekranda usulca belirir." },
  { title: "Anı defteri", text: "Yazılı, sesli ya da görüntülü mesajlar; doğrudan tarayıcıdan." },
  { title: "Kategoriler", text: "Karşılama, sahne, parti… Misafir yüklerken seçer, albüm kendiliğinden düzenlenir." },
  { title: "Görevler", text: "Misafirlere küçük fotoğraf görevleri verin; katılım artar, albüm çeşitlenir." },
  { title: "Etkinlik akışı", text: "Saatli program; o an hangi bölüm yaşanıyorsa misafir sayfasında öne çıkar." },
  { title: "Her etkinliğe bir tema", text: "Zarif, minimal, gece ya da kurumsal; misafir sayfası ve QR kartlar etkinliğinize uyum sağlar." },
  { title: "Görev liderlik tablosu", text: "En çok görevi tamamlayan misafirler misafir sayfasında ve canlı ekranda yarışır." },
  { title: "Kalpler ve en sevilenler", text: "Misafirler beğendikleri karelere kalp bırakır; galeri en sevilenlere göre sıralanır, kalpler canlı ekranda uçuşur." },
  { title: "Ortak yöneticiler", text: "Etkinliği birlikte yönetin: en fazla beş kişi moderasyon ve ayarlarda size yardım eder." },
  { title: "Masaya özel QR", text: "Her masanın kartında kendi QR’ı; yüklemeler masa numarasıyla kaydedilir, galeride masaya göre süzülür." },
  { title: "Onay modu", text: "Dilerseniz hiçbir kare, siz onaylamadan albümde görünmez." },
  { title: "Tek dokunuşla kaldırın", text: "İstemediğiniz bir kareyi gizleyin ya da silin; albümden hemen kalkar." },
  { title: "Sizin Drive’ınız", text: "Tüm dosyalar kendi Google hesabınızda, kendi klasörünüzde durur." },
  { title: "İstatistikler", text: "Kaç misafir, kaç kare, kaç mesaj; hepsi bir bakışta." },
  { title: "Gizlilik", text: "Albümü yalnızca bağlantıya sahip olanlar görebilir." },
  { title: "Kurulum yok", text: "Her şey tarayıcıda; misafirlerinizden hiçbir şey indirmeleri istenmez." },
];

const INVITE_STEPS: Array<{ title: MsgKey; text: MsgKey }> = [
  { title: "Davetiyenizi tasarlayın", text: "Altı şablon, kendi renginiz ve metniniz. Program, kıyafet notu, harita ve “takvime ekle” hazır." },
  { title: "Herkese kendi bağlantısı", text: "Davetiye “Sevgili Ayşe,” diye açılır. Kişi sınırını siz belirlersiniz; bağlantıyı SMS’le ya da paylaşım menüsünden tek dokunuşla gönderin." },
  { title: "Yanıtlar kendiliğinden gelsin", text: "Misafir katılımını, gelecek herkesin adını ve menü tercihini yazar; son tarihe kadar değiştirebilir." },
  { title: "Drive’da tablo, salonda masa", text: "Her yanıt Google Drive’ınızdaki tabloya yazılır ve oturma planınızın misafir listesine düşer." },
];

const SEATING_POINTS: Array<{ title: MsgKey; text: MsgKey }> = [
  { title: "Listenizi içe aktarın", text: "Excel, CSV ya da PDF davetli listenizi yükleyin; isimler, gruplar ve menü tercihleri kendiliğinden okunur." },
  { title: "Salonu çizin", text: "Yuvarlak, dikdörtgen ve baş masalar; dans pisti, sahne, bar. Sürükleyin, döndürün, boyutlandırın." },
  { title: "Sürükle, yerleştir", text: "Misafirleri sandalyelere sürükleyin ya da telefonda dokunarak yerleştirin. Kim nerede, bir bakışta görün." },
  { title: "Yazdırın, paylaşın", text: "Planı PNG ya da PDF olarak alın; her masanın misafir listesi de hazır." },
];

type Cell = boolean | MsgKey;
const COMPARISON: { label: MsgKey; mira: Cell; apps: Cell; shared: Cell }[] = [
  { label: "Misafirin uygulama indirmesi", mira: "Gerekmez", apps: "Gerekir", shared: "Çoğu zaman gerekir" },
  { label: "Hesap açma", mira: "Gerekmez", apps: "Gerekir", shared: "Gerekir" },
  { label: "Her telefonda çalışır", mira: true, apps: "Mağazaya bağlı", shared: "Platforma bağlı" },
  { label: "Orijinal çözünürlük", mira: true, apps: "Değişken", shared: "Çoğu zaman sıkıştırılır" },
  { label: "Video", mira: true, apps: true, shared: "Sınırlı" },
  { label: "QR masa kartı", mira: true, apps: false, shared: false },
  { label: "Dijital davetiye ve LCV", mira: true, apps: "Ayrı uygulama", shared: false },
  { label: "Oturma planı", mira: true, apps: false, shared: false },
  { label: "Dosyalar kimde kalır", mira: "Sizin Drive’ınızda", apps: "Uygulamada", shared: "Platformda" },
  { label: "Ücret", mira: "Pro paket", apps: "Çoğu zaman ücretli", shared: "Ücretsiz" },
];

const INCLUDED: MsgKey[] = [
  "Sınırsız misafir, Drive’ınız kadar yer",
  "Orijinal kalitede fotoğraf ve video",
  "Canlı ekran ve anı defteri",
  "Görevler, etkinlik akışı ve temalar",
  "Kalpler, ortak yöneticiler ve masaya özel QR",
  "QR kart atölyesi (PNG · PDF)",
  "Dijital davetiye, LCV ve Drive’da yanıt tablosu",
  "Oturma planı ve davetli listesi (Excel · PDF)",
  "Onay modu ve kategoriler",
  "Tüm albümü tek seferde indirme",
  "Depolama kendi Google Drive’ınızda",
  "Görev liderlik tablosu",
  "Öne çıkanlar videosu ve katılım raporu",
  "Marka kiti, paylaşım çerçeveleri ve fotokitap",
];

const FAQ: Array<{ q: MsgKey; a: MsgKey }> = [
  {
    q: "Nasıl çalışıyor?",
    a: "Etkinliğinizi oluşturup Google Drive’ınızı bağlarsınız; size özel bir QR kod ve bağlantı hazırlanır. Misafirleriniz kodu okutup paylaştıkça her kare Drive’ınızdaki etkinlik klasörüne düşer ve albümde belirir.",
  },
  {
    q: "Sadece düğünler için mi?",
    a: "Hayır. Düğün, nişan, kurumsal etkinlik, konferans, doğum günü, mezuniyet ya da festival… Etkinlik türünü seçtiğinizde tema, görevler ve misafir sayfası ona göre hazırlanır; hepsini dilediğiniz gibi değiştirebilirsiniz.",
  },
  {
    q: "Davetiye yanıtları nereye gidiyor?",
    a: "Her yanıt panelinize ve Google Drive’ınızdaki “Davetiye Yanıtları” tablosuna anında yazılır; katılanlar oturma planınızın misafir listesine eklenir. Misafir yanıtını son tarihe kadar aynı bağlantıdan değiştirebilir.",
  },
  { q: "Misafirlerin uygulama indirmesi gerekiyor mu?", a: "Hayır. Her şey telefonun tarayıcısında çalışır; hesap ya da şifre de yok. Yalnızca adlarını yazmaları istenir." },
  { q: "Kurulum ne kadar sürer?", a: "Birkaç dakika. Giriş yapın, etkinliğinizi oluşturun, Drive’ınızı bağlayın ve kartınızı indirin." },
  {
    q: "Fotoğraflar nerede saklanıyor?",
    a: "Kendi Google Drive hesabınızda, sizin için açılan bir klasörde. Fotoğraflar, videolar ve sesli mesajlar ayrı klasörlerde durur. Dosyalar her zaman sizindir.",
  },
  { q: "Kalite düşüyor mu?", a: "Hayır. Her dosya telefondan çıktığı haliyle, sıkıştırılmadan yüklenir; indirdiğinizde de aslını alırsınız." },
  { q: "Video yüklenebiliyor mu?", a: "Evet. Büyük videolar parça parça yüklenir; bağlantı koparsa tek dokunuşla yeniden denenebilir." },
  { q: "İstemediğim bir fotoğraf yüklenirse?", a: "Panelden tek dokunuşla gizleyebilir ya da silebilirsiniz. Onay modunu açarsanız, siz onaylamadıkça hiçbir kare görünmez." },
  {
    q: "Ücreti ne kadar?",
    a: "Etkinlik oluşturmak ve ayarlarını yönetmek için Pro paket gerekir; Pro’da tüm özellikler açıktır, misafir ya da kare sınırı yoktur. Ortak yönetici olarak davet edildiğiniz etkinlikleri ücretsiz hesapla yönetebilirsiniz. Dosyalar kendi Google Drive’ınızda durduğu için depolama size ek maliyet çıkarmaz.",
  },
];

/* --------------------------------------------------------------- primitives */

/** Shared classes, so equal things stay equal across the page. */
const cls = {
  wrap: "mx-auto max-w-6xl px-6 sm:px-8",
  section: "py-24 sm:py-32",
  h2: "font-brand text-[2.5rem] leading-[1.08] sm:text-5xl",
  h3: "text-[17px] leading-snug font-medium text-stone-900",
  body: "text-[15px] leading-relaxed text-stone-600",
  primary:
    "inline-flex h-12 items-center justify-center rounded-[10px] bg-stone-900 px-6 text-[15px] font-medium text-stone-50 transition-[background-color,transform] duration-150 ease-out hover:bg-stone-800 active:scale-[0.98]",
  primaryOnDark:
    "inline-flex h-12 items-center justify-center rounded-[10px] bg-stone-50 px-6 text-[15px] font-medium text-stone-900 transition-[background-color,transform] duration-150 ease-out hover:bg-white active:scale-[0.98]",
  secondaryOnDark:
    "inline-flex h-12 items-center justify-center rounded-[10px] border border-stone-700 px-6 text-[15px] text-stone-100 transition-colors duration-150 ease-out hover:border-stone-500",
  textLink: "text-[15px] text-stone-900 underline decoration-stone-300 transition-colors hover:decoration-stone-900",
} as const;

function SectionHead({ title, text, dark = false }: { title: ReactNode; text?: string; dark?: boolean }) {
  return (
    <div className="mb-14 max-w-2xl sm:mb-16">
      <h2 className={cls.h2}>{title}</h2>
      {text && <p className={`mt-5 max-w-xl text-[17px] leading-relaxed ${dark ? "text-stone-400" : "text-stone-600"}`}>{text}</p>}
    </div>
  );
}

/** A guest photo stand-in with its frame number: the contact-sheet detail used across the page. */
function Frame35({ art, frame, by, className = "" }: { art: string; frame?: number; by?: string; className?: string }) {
  return (
    <span className={`relative block overflow-hidden ${className}`} style={{ background: art }}>
      {frame !== undefined && <span className="absolute top-1 left-1.5 text-[8px] text-white/70 tabular-nums">{frame}</span>}
      {by && <span className="absolute bottom-1 left-1.5 text-[8px] font-medium text-white/90">{by}</span>}
    </span>
  );
}

/** Deterministic QR-like glyph (decorative only — the real code is generated in the panel). */
const QR_SIZE = 21;
const QR_CELLS: boolean[] = Array.from({ length: QR_SIZE * QR_SIZE }, (_, i) => {
  const x = i % QR_SIZE;
  const y = Math.floor(i / QR_SIZE);
  const inFinder = (fx: number, fy: number) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7;
  for (const [fx, fy] of [
    [0, 0],
    [14, 0],
    [0, 14],
  ]) {
    if (inFinder(fx, fy)) {
      const dx = x - fx;
      const dy = y - fy;
      const ring = dx === 0 || dy === 0 || dx === 6 || dy === 6;
      const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
      return ring || core;
    }
  }
  if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) return false;
  return ((x * 7 + y * 13 + x * y * 3) % 5) < 2;
});

function QrGlyph({ className = "h-20 w-20" }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} className={className} shapeRendering="crispEdges" aria-hidden>
      {QR_CELLS.map((on, i) => (on ? <rect key={i} x={i % QR_SIZE} y={Math.floor(i / QR_SIZE)} width="1" height="1" fill="currentColor" /> : null))}
    </svg>
  );
}

/**
 * The hero's one moment: a printed table card on a reception table at night,
 * and the album it fills — guest photos arriving in the host's Drive folder,
 * each one developing in as it lands.
 */
function HeroTable({ t }: { t: T }) {
  return (
    <div
      className="relative aspect-[6/5] w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-stone-900 sm:aspect-[7/6]"
      style={{
        background:
          "radial-gradient(70% 60% at 22% 70%, rgba(232,190,140,0.16) 0%, transparent 70%), linear-gradient(180deg, #1d1f22 0%, #141517 100%)",
      }}
      aria-hidden
    >
      {/* Table edge: the cloth catches a little light where the card stands. */}
      <span className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-white/[0.05] to-transparent" />

      {/* Tent card */}
      <div className="absolute bottom-[9%] left-[6%] w-[34%] -rotate-[3deg]">
        <div className="relative rounded-[4px] bg-[#fbfbf9] px-[9%] pt-[12%] pb-[10%] text-center text-[#1d1e20] shadow-[0_1px_0_rgba(255,255,255,0.6)_inset,0_24px_40px_-16px_rgba(0,0,0,0.7)]">
          <span className="absolute inset-x-0 top-0 h-2.5 rounded-t-[4px] bg-gradient-to-b from-black/10 to-transparent" />
          <p className="font-brand text-[clamp(0.95rem,2.1vw,1.45rem)] leading-none font-medium">Elif &amp; Can</p>
          <p className="mt-1.5 text-[clamp(0.5rem,0.9vw,0.65rem)] text-[#6b6f73]">{t("Masa {n}", { n: 4 })}</p>
          <div className="mx-auto mt-[10%] w-[72%] text-[#1d1e20]">
            <QrGlyph className="h-auto w-full" />
          </div>
          <p className="mt-[10%] text-[clamp(0.5rem,0.95vw,0.7rem)] leading-snug text-[#505357]">{t("Kodu okutun, karelerinizi bırakın")}</p>
        </div>
        <span className="absolute -bottom-2 left-1/2 h-3 w-[90%] -translate-x-1/2 rounded-[50%] bg-black/50 blur-md" />
      </div>

      {/* The album it fills */}
      <div className="absolute top-[7%] right-[5%] w-[49%] rounded-xl bg-white p-[2.5%] shadow-[0_24px_48px_-20px_rgba(0,0,0,0.6)]">
        <div className="flex items-baseline justify-between gap-2 px-1 pt-0.5 pb-2">
          <p className="truncate text-[clamp(0.6rem,1vw,0.8rem)] font-medium text-stone-900">Elif &amp; Can</p>
          <p className="shrink-0 text-[clamp(0.55rem,0.85vw,0.7rem)] text-stone-500 tabular-nums">{t("{n} kare", { n: 128 })}</p>
        </div>
        <div className="grid grid-cols-3 gap-[3px] overflow-hidden rounded-[6px]">
          {SHEET.map((p, i) => (
            <span key={p.frame} className="mira-develop relative" style={{ animationDelay: `${300 + i * 90}ms`, ["--i" as string]: i }}>
              <Frame35 art={p.art} frame={p.frame} by={p.by} className="aspect-[4/5]" />
              {i === 0 && <span className="absolute inset-0 ring-2 ring-amber-400 ring-inset" />}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1.5 px-1 pt-2 text-[clamp(0.55rem,0.85vw,0.7rem)] text-stone-500">
          <HardDrive className="h-3 w-3 shrink-0" strokeWidth={1.5} />
          <span className="truncate">{t("Sizin Drive’ınız")}</span>
          <span className="ml-auto shrink-0 text-amber-700">{t("Az önce")}</span>
        </div>
      </div>
    </div>
  );
}

/** A guest page in an event theme, on a phone standing in the card (decorative). */
function EventScreen({ occasion, t }: { occasion: Occasion; t: T }) {
  const th = THEMES[occasion.theme];
  const ink = th.scale["900"];
  const muted = th.scale["500"];
  const line = occasion.module.translate ? t(occasion.module.line as MsgKey) : occasion.module.line;
  return (
    <div className="relative h-[19rem] overflow-hidden" style={{ background: th.scale["100"] }} aria-hidden>
      <div
        className="absolute top-7 left-1/2 w-[196px] -translate-x-1/2 rounded-[2rem] p-[7px] shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
        style={{ backgroundColor: th.dark ? "#2a2834" : "#ffffff", border: `1px solid ${th.scale["200"]}` }}
      >
        <div className="overflow-hidden rounded-[1.55rem]" style={{ backgroundColor: th.scale["50"], color: ink }}>
          <div className="flex items-center justify-between px-4 pt-2.5 text-[7px] font-medium" style={{ color: muted }}>
            <span className="tabular-nums">9:41</span>
            <span className="h-1.5 w-8 rounded-full" style={{ backgroundColor: th.scale["200"] }} />
          </div>
          <div className="px-3.5 pt-2.5 pb-2">
            <p className={`truncate text-[15px] leading-tight ${th.heading === "display" ? "font-brand font-medium" : "font-medium"}`}>{occasion.sample}</p>
            <p className="mt-0.5 text-[7.5px] tabular-nums" style={{ color: muted }}>
              {occasion.date}
            </p>
          </div>
          <Frame35 art={occasion.art} by="Ayşe" className="mx-2.5 aspect-[4/3] rounded-xl" />
          <div className="mx-2.5 mt-2 flex items-center gap-2 rounded-xl px-2.5 py-2" style={{ backgroundColor: th.surface, border: `1px solid ${th.scale["200"]}` }}>
            <span className="h-5 w-5 shrink-0 rounded-md" style={{ backgroundColor: th.accent }} />
            <span className="min-w-0 flex-1">
              <span className="block text-[6.5px] font-medium" style={{ color: muted }}>
                {t(occasion.module.eyebrow)}
              </span>
              <span className="block truncate text-[8.5px]">{line}</span>
            </span>
            <span className="text-[7px] tabular-nums" style={{ color: th.scale["600"] }}>
              {occasion.module.chip}
            </span>
          </div>
          <div className="mx-2.5 mt-2 rounded-xl py-2.5 text-center text-[8.5px] font-medium text-white" style={{ backgroundColor: th.accent }}>
            {t("Fotoğraf yükle")}
          </div>
          <div className="grid grid-cols-3 gap-[3px] px-2.5 pt-2 pb-3">
            {[0.9, 0.6, 0.75].map((o, i) => (
              <span key={i} className="aspect-square rounded-[4px]" style={{ background: occasion.art, opacity: o }} />
            ))}
          </div>
        </div>
      </div>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16" style={{ background: `linear-gradient(to top, ${th.scale["100"]}, transparent)` }} />
    </div>
  );
}

const PHONE_GALLERY: Array<{ art: string; hearts?: number }> = [
  { art: PHOTO.candle, hearts: 12 },
  { art: PHOTO.dress, hearts: 8 },
  { art: PHOTO.dance, hearts: 5 },
  { art: PHOTO.flowers },
  { art: PHOTO.dusk },
  { art: PHOTO.portrait },
];

/** Decorative guest page: tasks card with progress, upload button, gallery with hearts. */
function PhoneMock({ t }: { t: T }) {
  const tasks: Array<[MsgKey, boolean]> = [
    ["Ekiple bir grup fotoğrafı", true],
    ["Sahneden bir kare", false],
    ["Günün en komik anı", false],
  ];
  return (
    <div className="relative mx-auto w-[260px] rounded-[2.4rem] border border-stone-300 bg-white p-2.5 shadow-[0_8px_24px_rgba(23,24,26,0.08)]" aria-hidden>
      <div className="overflow-hidden rounded-[1.9rem] bg-stone-50">
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-4 pt-6 pb-3">
          <div>
            <p className="font-brand text-lg leading-none font-medium">Elif &amp; Can</p>
            <p className="mt-1 text-[8px] text-stone-500">{t("12 Eylül")}</p>
          </div>
          <span className="rounded-md border border-stone-200 px-2 py-0.5 text-[8px] text-stone-600">Ayşe</span>
        </div>
        <div className="space-y-2.5 p-3">
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
            <div className="flex items-center gap-2 px-3 py-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-stone-900 text-white">
                <ListChecks className="h-3 w-3" strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[7.5px] font-medium text-stone-500">{t("Görevler")}</p>
                <p className="truncate text-[9px] text-stone-800">{t("Bir görev seçin, anı yakalayın")}</p>
              </div>
              <span className="text-[8px] text-stone-500 tabular-nums">1/3</span>
            </div>
            <div className="h-0.5 bg-stone-100">
              <div className="h-full w-1/3 bg-amber-600" />
            </div>
            {tasks.map(([task, done]) => (
              <div key={task} className="flex items-center gap-2 border-t border-stone-100 px-3 py-1.5">
                <span className={`flex h-3.5 w-3.5 items-center justify-center rounded-full ${done ? "bg-stone-900 text-white" : "border border-stone-300"}`}>
                  {done && <Check className="h-2 w-2" strokeWidth={3} />}
                </span>
                <span className={`flex-1 truncate text-[8.5px] ${done ? "text-stone-400" : "text-stone-700"}`}>{t(task)}</span>
                <span className="text-[7.5px] font-medium text-stone-900">{done ? "" : t("Katıl")}</span>
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-stone-900 py-3 text-center text-[10px] font-medium text-stone-50">{t("Fotoğraf yükle")}</div>
          <div className="grid grid-cols-3 gap-0.5 overflow-hidden rounded-lg">
            {PHONE_GALLERY.map((p, i) => (
              <div key={i} className="relative aspect-square" style={{ background: p.art }}>
                {p.hearts && (
                  <span className="absolute right-0.5 bottom-0.5 inline-flex items-center gap-0.5 rounded-sm bg-black/45 px-1 text-[6.5px] text-white tabular-nums">
                    <Heart className="h-1.5 w-1.5 fill-current" strokeWidth={0} />
                    {p.hearts}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A tent card standing on the table: printed face, fold shadow and contact shadow (decorative). */
function TentCard({ variant, t }: { variant: "wedding" | "party" | "corporate"; t: T }) {
  const face =
    variant === "wedding"
      ? { bg: "#fbfaf6", fg: "#2b2620", muted: "#8f7650" }
      : variant === "party"
        ? { bg: "#1f1a20", fg: "#f6efe8", muted: "#d9a77f" }
        : { bg: "#ffffff", fg: "#0f1b2d", muted: "#2f54d1" };
  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-[4px] shadow-[0_1px_2px_rgba(0,0,0,0.06),0_24px_32px_-20px_rgba(23,24,26,0.45)]" style={{ backgroundColor: face.bg, color: face.fg }}>
        <span className="absolute inset-x-0 top-0 h-3" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.1), transparent)" }} />
        <div className="flex aspect-[3/4] flex-col items-center justify-between px-5 pt-7 pb-6 text-center">
          {variant === "wedding" && <span className="pointer-events-none absolute inset-2.5 rounded-[2px] border" style={{ borderColor: `${face.muted}55` }} />}
          {variant === "corporate" && (
            <div className="absolute inset-x-0 top-0 flex h-9 items-center gap-2 px-4" style={{ backgroundColor: face.muted }}>
              <span className="h-3.5 w-3.5 rounded-[3px] bg-white/90" />
              <span className="text-[10px] font-semibold text-white">Atlas</span>
            </div>
          )}
          <p className={`relative text-[9px] ${variant === "corporate" ? "mt-7" : ""}`} style={{ color: face.muted }}>
            {variant === "wedding" ? t("Anılarınızı paylaşın") : variant === "party" ? t("Parti Anılarınız Burada") : t("Etkinlik Anılarınız Burada")}
          </p>
          <div className="relative rounded-[3px] bg-white p-2 text-stone-900">
            <QrGlyph className="h-[4.5rem] w-[4.5rem]" />
          </div>
          <div className="relative">
            <p className={variant === "corporate" ? "text-[15px] font-medium" : "font-brand text-xl font-medium"}>
              {variant === "wedding" ? "Elif & Can" : variant === "party" ? "Deniz 30" : "Atlas Summit ’26"}
            </p>
            <p className="mt-1 text-[9px]" style={{ color: face.muted }}>
              {variant === "wedding" ? t("Masa {n}", { n: 4 }) : t("Kodu okutun, karelerinizi bırakın")}
            </p>
          </div>
        </div>
      </div>
      <span className="absolute -bottom-3 left-1/2 h-4 w-[85%] -translate-x-1/2 rounded-[50%] bg-black/15 blur-md" aria-hidden />
    </div>
  );
}

function CompareCell({ value, strong = false, t }: { value: Cell; strong?: boolean; t: T }) {
  if (value === true) return <Check className={`h-4 w-4 ${strong ? "text-amber-700" : "text-stone-500"}`} strokeWidth={1.75} aria-label={t("Var")} />;
  if (value === false) return <Minus className="h-4 w-4 text-stone-300" strokeWidth={1.75} aria-label={t("Yok")} />;
  return <span className={strong ? "text-stone-900" : "text-stone-500"}>{t(value)}</span>;
}

/* --------------------------------------------------------------------- page */

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getServerT();
  const social = socialDefaults(lang);
  // Search results, the browser tab and share cards all show just the brand name.
  const title = BRAND.name;
  const description = t(
    "Misafirleriniz QR kodu okutur; düğün, nişan ve etkinlik fotoğraf ve videoları uygulama indirmeden, orijinal kalitede Google Drive’ınıza gelir. Dijital davetiye, LCV ve oturma planı da Mira’da.",
  );
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: { ...social.openGraph, url: "/", title, description },
    twitter: { ...social.twitter, title, description },
  };
}

/**
 * Structured data for Google: who we are (Organization), the site
 * (WebSite), the product (SoftwareApplication) and the FAQ shown on the page.
 */
function JsonLd({ t }: { t: T }) {
  const base = siteUrl();
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${base}/#organization`, name: BRAND.name, url: `${base}/`, logo: `${base}/icon.svg` },
      { "@type": "WebSite", "@id": `${base}/#website`, url: `${base}/`, name: BRAND.name, inLanguage: "tr-TR", publisher: { "@id": `${base}/#organization` } },
      {
        "@type": "SoftwareApplication",
        name: BRAND.name,
        url: `${base}/`,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Web, iOS, Android",
        description: t(BRAND.description),
        publisher: { "@id": `${base}/#organization` },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map(({ q, a }) => ({ "@type": "Question", name: t(q), acceptedAnswer: { "@type": "Answer", text: t(a) } })),
      },
    ],
  };
  // "<" is escaped so no answer text can close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export default async function HomePage() {
  const { t } = await getServerT();
  return (
    <main className="min-h-dvh bg-stone-50 text-stone-900">
      <JsonLd t={t} />

      {/* Navigation: fixed, blends with whatever is beneath it (paper or the ink of the fly-through). */}
      <header className="fixed inset-x-0 top-0 z-30 text-stone-50 mix-blend-difference">
        <div className={`${cls.wrap} flex h-16 items-center justify-between gap-6`}>
          <Link href="/" aria-label={BRAND.name}>
            <BrandLogo className="text-base" markClassName="h-5 w-5" />
          </Link>
          <nav className="hidden items-center gap-7 text-[14px] lg:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="opacity-75 transition-opacity hover:opacity-100">
                {t(n.label)}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <LanguageSwitcher tone="dark" />
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-[8px] border border-current px-4 text-[14px] font-medium transition-colors hover:bg-stone-50 hover:text-stone-900"
            >
              {t("Giriş")}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero: pinned stage; scrolling flies into the "i" of the wordmark and its ink becomes the night table below. */}
      <HeroFlyThrough>
        <div className={`${cls.wrap} flex h-full flex-col justify-end pt-24 pb-14`}>
          <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              {/* The page's single H1: what Mira does, in the words people search for. */}
              <h1 className="text-xl leading-snug font-medium sm:text-2xl">
                <span className="sr-only">{BRAND.name}: </span>
                {t("Her etkinliğin fotoğrafları ve videoları, tek bir QR kodla")}
              </h1>
              <p className="mt-2 text-[15px] leading-relaxed opacity-70">
                {t("Düğünden konferansa, doğum gününden festivale; misafirleriniz uygulama indirmeden paylaşır.")}
              </p>
              {/* What the name means, set like a dictionary entry: headword, then its sense. */}
              <p className="mt-5 text-[13px] leading-relaxed opacity-60">
                <span lang="la" className="font-brand text-[15px] italic opacity-100">mīrus, mīra</span>
                <span className="mx-2">:</span>
                {t("hayranlık uyandıran, harika, olağanüstü ve mucizevi")}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-x-7 gap-y-4">
              <Link
                href="/login"
                className="inline-flex h-12 items-center rounded-[10px] bg-stone-50 px-6 text-[15px] font-medium text-black transition-opacity hover:opacity-85"
              >
                {t("Albümünüzü oluşturun")}
              </Link>
              <a href="#nasil-calisir" className="text-[15px] underline decoration-current/40 underline-offset-4 transition-colors hover:decoration-current">
                {t("Nasıl çalışır")}
              </a>
            </div>
          </div>
        </div>
      </HeroFlyThrough>

      {/* How it works: the ink of the fly-through becomes the night table. */}
      <section id="nasil-calisir" className="scroll-mt-20 bg-stone-900 text-stone-50">
        <div className={`${cls.wrap} ${cls.section}`}>
          <div className="mb-20 grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div>
              <h2 className={cls.h2}>{t("Masadaki karttan sizin Drive’ınıza")}</h2>
              <p className="mt-5 max-w-md text-[17px] leading-relaxed text-stone-400">
                {t("Misafir kartı okutur, kare birkaç saniye içinde albümünüzde belirir; aslı Google Drive’ınızda durur.")}
              </p>
            </div>
            <HeroTable t={t} />
          </div>
          <h3 className="mb-10 text-xl font-medium text-stone-300">{t("Üç adımda hazır")}</h3>
          <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t border-stone-700 pt-6">
                <p className="text-sm text-stone-500 tabular-nums">{i + 1}</p>
                <h3 className="mt-6 text-xl font-medium">{t(s.title)}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-stone-400">{t(s.text)}</p>
              </li>
            ))}
          </ol>
          <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {CALLOUTS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-3">
                <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-stone-500" strokeWidth={1.5} />
                <div>
                  <p className="text-[15px] text-stone-50">{t(title)}</p>
                  <p className="mt-1 text-sm leading-relaxed text-stone-400">{t(text)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built for every event */}
      <section id="etkinlikler" className={`${cls.wrap} ${cls.section} scroll-mt-20`}>
        <SectionHead
          title={t("Her etkinliğe göre hazırlanır")}
          text={t("Etkinlik türünü seçin; tema, görevler ve misafir sayfası ona göre hazırlansın. Gerisini dilediğiniz gibi değiştirin.")}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OCCASIONS.map((occasion) => {
            const { icon: Icon, title, text, chips } = occasion;
            return (
              <article key={title} className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <EventScreen occasion={occasion} t={t} />
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-[18px] w-[18px] shrink-0 text-stone-500" strokeWidth={1.5} />
                    <h3 className={cls.h3}>{t(title)}</h3>
                  </div>
                  <p className="flex-1 text-sm leading-relaxed text-stone-600">{t(text)}</p>
                  <p className="pt-2 text-[13px] text-stone-500">{chips.map((chip) => t(chip)).join(", ")}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Guest experience */}
      <section className="border-t border-stone-200">
        <div className={`${cls.wrap} ${cls.section}`}>
          <SectionHead title={t("Misafiriniz için otuz saniye")} text={t("Kartı gördüğü andan albümü açtığı ana kadar her şey akıp gider.")} />
          <div className="grid items-center gap-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <ol className="border-t border-stone-200">
              {GUEST_JOURNEY.map((s, i) => (
                <li key={s.title} className="flex gap-5 border-b border-stone-200 py-5">
                  <span className="w-5 shrink-0 pt-px text-sm text-stone-400 tabular-nums">{i + 1}</span>
                  <div>
                    <h3 className={cls.h3}>{t(s.title)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-stone-600">{t(s.text)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <PhoneMock t={t} />
          </div>
        </div>
      </section>

      {/* Cards */}
      <section className="border-t border-stone-200 bg-stone-100">
        <div className={`${cls.wrap} ${cls.section}`}>
          <SectionHead
            title={t("Masada sessiz bir davet")}
            text={t("Etkinlik türünüze göre önerilen şablonlarla başlayın: düğün masasından konferans salonuna, masa kartı, giriş panosu ya da sadece QR; hepsi baskıya hazır.")}
          />
          {/* A tabletop in daylight: three tent cards in the real template palettes. */}
          <div className="relative overflow-hidden rounded-2xl bg-[#dfe0dd] px-6 pt-14 pb-20 sm:px-12" aria-hidden>
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/[0.05] to-transparent" />
            <div className="relative mx-auto grid max-w-3xl grid-cols-3 items-end gap-4 sm:gap-10">
              <div className="-rotate-[3deg]">
                <TentCard variant="wedding" t={t} />
              </div>
              <div className="-translate-y-4">
                <TentCard variant="party" t={t} />
              </div>
              <div className="rotate-[2deg]">
                <TentCard variant="corporate" t={t} />
              </div>
            </div>
          </div>
          <div className="mt-16 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
            {CARD_OPTIONS.map((o) => (
              <div key={o.title} className="border-t border-stone-300 py-6">
                <h3 className={cls.h3}>{t(o.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{t(o.text)}</p>
                <p className="mt-3 text-[13px] text-stone-500">{t(o.note)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="ozellikler" className={`${cls.wrap} ${cls.section} scroll-mt-20`}>
        <SectionHead title={t("Gereken her şey, fazlası değil")} />
        <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="border-t border-stone-200 py-5">
              <h3 className={cls.h3}>{t(f.title)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{t(f.text)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Invitations & RSVP */}
      <section id="davetiye" className="scroll-mt-20 border-t border-stone-200 bg-white">
        <div className={`${cls.wrap} ${cls.section}`}>
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            <div>
              <h2 className={cls.h2}>{t("Davetiyeden masaya, tek yerde")}</h2>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-stone-600">
                {t("Kişiye özel dijital davetiyenizi gönderin; yanıtlar kendiliğinden gelsin, Drive’daki tabloya yazılsın ve oturma planınıza dökülsün.")}
              </p>
              <Link href="/davetiye" className={`mt-6 inline-block ${cls.textLink}`}>
                {t("Davetiye şablonlarını görün")}
              </Link>
              <ol className="mt-10">
                {INVITE_STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-5 border-t border-stone-200 py-5">
                    <span className="w-5 shrink-0 pt-px text-sm text-stone-400 tabular-nums">{i + 1}</span>
                    <div>
                      <h3 className={cls.h3}>{t(s.title)}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-stone-600">{t(s.text)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <InviteIllustration t={t} />
          </div>
        </div>
      </section>

      {/* Seating planner */}
      <section id="oturma-plani" className="scroll-mt-20 border-t border-stone-200">
        <div className={`${cls.wrap} ${cls.section} grid items-center gap-14 lg:grid-cols-2`}>
          <div>
            <h2 className={cls.h2}>{t("Herkes doğru masada")}</h2>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-stone-600">
              {t("Davetli listenizden salon planına, tek bir yerde. Masaları yerleştirin, misafirleri sürükleyin; plan siz çalıştıkça kaydedilir.")}
            </p>
            <div className="mt-10 grid gap-x-10 sm:grid-cols-2">
              {SEATING_POINTS.map((p) => (
                <div key={p.title} className="border-t border-stone-200 py-5">
                  <h3 className={cls.h3}>{t(p.title)}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{t(p.text)}</p>
                </div>
              ))}
            </div>
          </div>
          <SeatingIllustration t={t} />
        </div>
      </section>

      {/* After the event */}
      <section className="border-t border-stone-200 bg-stone-100">
        <div className={`${cls.wrap} ${cls.section} grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
          <SectionHead title={t("Etkinlik bitince de bitmez")} text={t("Kareler toplandıktan sonra onları paylaşmanın, saklamanın ve ölçmenin en kolay yolu.")} />
          <div className="grid gap-x-10 sm:grid-cols-2">
            {AFTER_EVENT.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-3 border-t border-stone-300 py-6">
                <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-stone-500" strokeWidth={1.5} />
                <div>
                  <h3 className={cls.h3}>{t(title)}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{t(text)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section id="karsilastirma" className="scroll-mt-20 border-t border-stone-200 bg-white">
        <div className={`${cls.wrap} ${cls.section}`}>
          <SectionHead
            title={t("Neden {brand}?", { brand: BRAND.name })}
            text={t("Paylaşmak ne kadar kolaysa, albüm o kadar dolu olur. Farkı yaratan, aradaki engelleri kaldırmak.")}
          />
          <div className="-mx-6 overflow-x-auto px-6">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-900">
                  <th className="py-4 pr-6 font-normal text-stone-500" />
                  <th className="py-4 pr-6 font-brand text-2xl font-medium">{BRAND.name}</th>
                  <th className="py-4 pr-6 font-normal text-stone-500">{t("Fotoğraf uygulamaları")}</th>
                  <th className="py-4 font-normal text-stone-500">{t("Paylaşılan albümler")}</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((r) => (
                  <tr key={r.label} className="border-b border-stone-200">
                    <th scope="row" className="py-4 pr-6 font-normal text-stone-600">
                      {t(r.label)}
                    </th>
                    <td className="bg-stone-50 px-4 py-4">
                      <CompareCell value={r.mira} strong t={t} />
                    </td>
                    <td className="py-4 pr-6 pl-4">
                      <CompareCell value={r.apps} t={t} />
                    </td>
                    <td className="py-4">
                      <CompareCell value={r.shared} t={t} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing: Pro creates and manages events; free accounts keep using what they have */}
      <section id="paketler" className={`${cls.wrap} ${cls.section} scroll-mt-20`}>
        <SectionHead
          title={t("Pro ile etkinliğinizi kurun")}
          text={t("Tüm özellikler Pro pakette. Misafir, kare ya da süre sınırı yok; dosyalarınız kendi Google Drive’ınızda.")}
        />
        <div className="grid gap-12 rounded-2xl bg-stone-900 p-8 text-stone-50 sm:p-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div className="flex flex-col">
            <p className="text-sm text-stone-400">Pro</p>
            <p className="mt-3 font-brand text-5xl leading-tight">{t("Her şey dahil")}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-400">{t("Etkinlik oluşturun, ayarlarını yönetin ve tüm araçları kullanın.")}</p>
            <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-10">
              <Link href="/iletisim?kaynak=pro" className={cls.primaryOnDark}>
                {t("Pro için iletişime geçin")}
              </Link>
              <Link href="/login" className={cls.secondaryOnDark}>
                {t("Giriş yapın")}
              </Link>
            </div>
          </div>
          <ul className="grid content-start gap-x-8 gap-y-3.5 text-[15px] text-stone-200 sm:grid-cols-2">
            {INCLUDED.map((i) => (
              <li key={i} className="flex gap-3">
                <Check className="mt-1 h-4 w-4 shrink-0 text-amber-300" strokeWidth={1.75} />
                {t(i)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="sss" className="scroll-mt-20 border-t border-stone-200 bg-white">
        <div className={`${cls.wrap} ${cls.section} grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]`}>
          <SectionHead title={t("Merak edilenler")} />
          <div className="border-t border-stone-200">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-b border-stone-200">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-stone-900 [&::-webkit-details-marker]:hidden">
                  <span className="text-[17px] font-medium">{t(f.q)}</span>
                  <Plus className="h-4 w-4 shrink-0 text-stone-500 transition-transform duration-200 ease-out group-open:rotate-45" strokeWidth={1.5} />
                </summary>
                <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-stone-600">{t(f.a)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-stone-900 text-stone-50">
        <div className={`${cls.wrap} grid items-end gap-10 py-24 sm:py-32 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]`}>
          <div>
            <h2 className="font-brand text-5xl leading-[1.05] sm:text-6xl">{t("Hiçbir an kaybolmasın")}</h2>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-stone-400">{t("Albümünüzü dakikalar içinde kurun; gerisini misafirleriniz tamamlasın.")}</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/login" className={cls.primaryOnDark}>
              {t("Albümünüzü oluşturun")}
            </Link>
            <Link href="/iletisim?kaynak=ana-sayfa" className={cls.secondaryOnDark}>
              {t("Detaylı bilgi için iletişime geçin")}
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-stone-900 text-stone-400">
        <div className={`${cls.wrap} flex flex-col gap-8 border-t border-stone-800 py-10 text-[13px] md:flex-row md:items-start md:justify-between`}>
          <BrandLogo className="text-sm text-stone-200" markClassName="h-4 w-4" />
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="transition-colors hover:text-stone-100">
                {t(n.label)}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </main>
  );
}
