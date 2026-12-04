/**
 * KVKK privacy notice ("aydınlatma metni") and cookie notice shown at /kvkk.
 *
 * Legal text is kept here, per language, instead of in the i18n dictionary:
 * it is long, reviewed as a whole by a lawyer, and the Turkish text is the
 * binding one. Fill in COMPANY (and the placeholders it feeds) before relying
 * on the page; anything still in [brackets] is shown on the page as written.
 */

export const COMPANY = {
  /** Legal name of the data controller, e.g. "Mira Yazılım Ltd. Şti." or a sole trader's full name. */
  name: "[Şirket Unvanı]",
  address: "[Açık adres]",
  mersis: "[MERSİS / Vergi No]",
  kep: "[KEP adresi]",
  email: "support@miraguest.com",
  /** Where Supabase stores the database, e.g. "AB (Frankfurt)". */
  databaseRegion: "[Supabase bölgesi]",
  /** Shown as "Son güncelleme". */
  updated: "2026-12-04",
} as const;

export interface LegalSection {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: { head: string[]; rows: string[][] };
  after?: string[];
}

export interface LegalDoc {
  title: string;
  lead: string;
  updatedLabel: string;
  note?: string;
  sections: LegalSection[];
}

const C = COMPANY;

const tr: LegalDoc = {
  title: "KVKK Aydınlatma Metni",
  lead: "Mira olarak kişisel verilerinizi yalnızca hizmeti sunmak için gereken ölçüde işliyoruz. Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) md. 10 uyarınca hangi verileri, neden ve nasıl işlediğimizi açıklar.",
  updatedLabel: "Son güncelleme",
  sections: [
    {
      id: "veri-sorumlusu",
      title: "1. Veri sorumlusu",
      paragraphs: [
        `Veri sorumlusu ${C.name} (“Mira”), ${C.address}, ${C.mersis}. İletişim: ${C.email} · KEP: ${C.kep}.`,
        "Misafirlerin yüklediği içerikler ve davetli listeleri bakımından veri sorumlusu, etkinliği düzenleyen kişi ya da kurumdur (“etkinlik sahibi”); Mira bu verileri etkinlik sahibi adına, onun talimatıyla işleyen veri işleyendir (bkz. Madde 4).",
      ],
    },
    {
      id: "veriler",
      title: "2. İşlediğimiz kişisel veriler",
      bullets: [
        "İletişim formu: ad soyad, e-posta, telefon (isteğe bağlı), notunuz, formu gönderdiğiniz sayfa ve dil tercihi.",
        "Etkinlik sahibi hesabı: ad soyad, e-posta, giriş bilgileri, hizmet süresi, bağlanan Google Drive hesabına erişim izni ve etkinlik ayarları.",
        "Misafirler: yüklenen fotoğraf, video ve sesli notlar, anı defteri mesajları, isteğe bağlı olarak yazılan ad ve cihazı tanımak için tarayıcıya yazılan rastgele bir kimlik.",
        "Davetliler: etkinlik sahibinin girdiği ad, telefon ve LCV / oturma bilgileri.",
        "Yüz arama (yalnızca etkinlik sahibi açtıysa ve misafir açık rıza verdiyse): fotoğraflardan çıkarılan yüz örüntüleri. Bu veri KVKK md. 6 kapsamında özel nitelikli (biyometrik) veridir.",
        "Güvenlik kayıtları: IP adresi, tarayıcı bilgisi ve istek zamanı; kötüye kullanımı ve aşırı istekleri engellemek için.",
      ],
    },
    {
      id: "amac",
      title: "3. İşleme amaçları ve hukuki sebepler",
      bullets: [
        "Talebinize dönüş yapmak, teklif ve görüşme süreçlerini yürütmek: sözleşmenin kurulması için gerekli olması (md. 5/2-c) ve meşru menfaatimiz (md. 5/2-f).",
        "Hesabı açmak, hizmeti sunmak, içerikleri etkinlik sahibinin Drive hesabına iletmek, destek vermek: sözleşmenin ifası (md. 5/2-c).",
        "Fatura, muhasebe ve resmi makam talepleri: hukuki yükümlülük (md. 5/2-ç).",
        "Hizmetin güvenliği, kötüye kullanımın ve saldırıların engellenmesi, hata takibi: meşru menfaat (md. 5/2-f).",
        "Yüz arama: yalnızca açık rıza (md. 6/2). Rıza verilmezse özellik kullanılmaz; rıza her zaman geri alınabilir.",
      ],
      after: ["Kişisel verilerinizi pazarlama listelerine eklemiyor, satmıyor ve reklam amacıyla kullanmıyoruz."],
    },
    {
      id: "roller",
      title: "4. Misafir verilerinde rolümüz",
      paragraphs: [
        "Misafirlerin yüklediği içerikler etkinlik sahibinin kendi Google Drive hesabına kaydedilir; Mira bu dosyaların kopyasını saklamaz. Misafir içerikleri ve davetli verileri bakımından KVKK’daki aydınlatma, rıza alma ve başvuruları yanıtlama yükümlülükleri etkinlik sahibine aittir.",
        "Mira, bu verileri yalnızca hizmeti sunmak için, etkinlik sahibinin talimatları doğrultusunda işler ve KVKK md. 12’deki teknik ve idari tedbirleri alır. Misafir olarak bir talebiniz varsa önce etkinlik sahibine başvurabilir, dilerseniz bize de yazabilirsiniz; talebinizi etkinlik sahibine iletiriz.",
      ],
    },
    {
      id: "aktarim",
      title: "5. Aktarım",
      paragraphs: [
        "Kişisel veriler yalnızca hizmetin çalışması için gereken altyapı sağlayıcılarına, gerektiği ölçüde aktarılır:",
      ],
      bullets: [
        `Supabase (veritabanı ve kimlik doğrulama), sunucu bölgesi: ${C.databaseRegion}.`,
        "Vercel (uygulamanın barındırılması), ABD.",
        "Google (etkinlik sahibinin bağladığı Google Drive ve Google ile giriş), ABD.",
        "Resend (iletişim formu e-postalarının gönderimi), ABD.",
        "Cloudflare (alan adı, DNS ve e-posta yönlendirme), ABD.",
        "Yetkili kamu kurum ve kuruluşları: kanunen zorunlu olduğunda.",
      ],
      after: [
        "Yurt dışına aktarımlar KVKK md. 9’da öngörülen güvencelerle (Kurul’un ilan ettiği standart sözleşmeler ve bildirimi dahil) yapılır.",
      ],
    },
    {
      id: "saklama",
      title: "6. Saklama süreleri",
      bullets: [
        "İletişim talepleri: talebin sonuçlanmasından itibaren en fazla 2 yıl.",
        "Etkinlik sahibi hesabı ve etkinlik kayıtları: hesap açık olduğu sürece; hizmet sona erdikten sonra dışa aktarma için tanınan süre ve kanuni saklama süreleri boyunca.",
        "Fatura ve muhasebe kayıtları: ilgili mevzuattaki süre boyunca (Vergi Usul Kanunu ve Türk Ticaret Kanunu uyarınca 10 yıla kadar).",
        "Güvenlik kayıtları: en fazla 1 yıl.",
        "Yüz arama verileri: etkinlik sahibi özelliği kapattığında, misafir rızasını geri aldığında ya da etkinlik silindiğinde silinir.",
      ],
      after: ["Süresi dolan veriler silinir, yok edilir ya da anonim hale getirilir."],
    },
    {
      id: "haklar",
      title: "7. Haklarınız",
      paragraphs: ["KVKK md. 11 uyarınca bize başvurarak:"],
      bullets: [
        "Kişisel verilerinizin işlenip işlenmediğini öğrenme ve işlenmişse bilgi talep etme,",
        "İşlenme amacını ve amaca uygun kullanılıp kullanılmadığını öğrenme,",
        "Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,",
        "Eksik veya yanlış işlenmişse düzeltilmesini, şartları oluştuğunda silinmesini veya yok edilmesini ve bu işlemlerin aktarıldığı üçüncü kişilere bildirilmesini isteme,",
        "Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç çıkmasına itiraz etme,",
        "Kanuna aykırı işleme nedeniyle zarara uğramanız halinde zararın giderilmesini talep etme",
      ],
      after: ["haklarına sahipsiniz."],
    },
    {
      id: "basvuru",
      title: "8. Başvuru",
      paragraphs: [
        `Başvurunuzu ${C.email} adresine, kayıtlı e-posta adresinizden; ${C.kep} KEP adresine ya da ${C.address} adresine yazılı olarak iletebilirsiniz. Başvurunuzda kimliğinizi doğrulamamıza yetecek bilgileri ve talebinizi açıkça belirtin.`,
        "Başvurular en geç 30 gün içinde ücretsiz olarak sonuçlandırılır. Yanıtımızdan memnun kalmazsanız Kişisel Verileri Koruma Kurulu’na şikâyette bulunabilirsiniz.",
      ],
    },
    {
      id: "cerezler",
      title: "9. Çerezler",
      paragraphs: [
        "Yalnızca sitenin çalışması için zorunlu çerezleri kullanıyoruz; reklam ya da takip çerezi kullanmıyoruz. Ziyaret istatistikleri için kullandığımız Vercel Analytics çerez kullanmaz ve sizi siteler arasında izlemez.",
      ],
      table: {
        head: ["Çerez", "Amaç", "Süre"],
        rows: [
          ["mira_lang", "Seçtiğiniz dili hatırlamak", "1 yıl"],
          ["eqr_guest", "Misafir cihazını tanımak, yüklemelerinizi size göstermek ve kötüye kullanımı sınırlamak", "180 gün"],
          ["sb-…", "Etkinlik sahibinin oturumunu açık tutmak (Supabase)", "Çıkış yapana kadar"],
          ["eqr_drive_oauth", "Google Drive bağlantısını güvenle tamamlamak", "10 dakika"],
        ],
      },
      after: ["Zorunlu çerezler KVKK md. 5/2-c ve f kapsamında işlenir; tarayıcınızdan silebilirsiniz, ancak bu durumda bazı özellikler çalışmayabilir."],
    },
    {
      id: "degisiklik",
      title: "10. Değişiklikler",
      paragraphs: ["Bu metni hizmetteki veya mevzuattaki değişikliklere göre güncelleyebiliriz. Güncel sürüm her zaman bu sayfada yayımlanır."],
    },
  ],
};

const en: LegalDoc = {
  title: "Privacy notice (KVKK)",
  lead: "At Mira we process your personal data only as far as needed to provide the service. This notice explains, under Article 10 of Turkey’s Personal Data Protection Law No. 6698 (“KVKK”), which data we process, why and how.",
  updatedLabel: "Last updated",
  note: "This is a translation for convenience; the Turkish text is the binding version.",
  sections: [
    {
      id: "veri-sorumlusu",
      title: "1. Data controller",
      paragraphs: [
        `The data controller is ${C.name} (“Mira”), ${C.address}, ${C.mersis}. Contact: ${C.email} · KEP: ${C.kep}.`,
        "For content uploaded by guests and for guest lists, the controller is the person or organisation hosting the event (the “host”); Mira processes that data on the host’s behalf and instructions as a processor (see section 4).",
      ],
    },
    {
      id: "veriler",
      title: "2. Personal data we process",
      bullets: [
        "Contact form: full name, email, phone (optional), your note, the page you sent it from and your language.",
        "Host account: name, email, sign-in details, service period, access to the connected Google Drive and event settings.",
        "Guests: uploaded photos, videos and voice notes, guestbook messages, a name if given, and a random identifier stored in the browser to recognise the device.",
        "Invitees: names, phone numbers and RSVP / seating details entered by the host.",
        "Face search (only if the host turned it on and the guest gave explicit consent): face patterns derived from photos. This is special-category (biometric) data under KVKK Article 6.",
        "Security logs: IP address, browser details and request time, to prevent abuse and excessive requests.",
      ],
    },
    {
      id: "amac",
      title: "3. Purposes and legal grounds",
      bullets: [
        "Replying to your request and handling offers and calls: necessary to enter into a contract (Art. 5/2-c) and our legitimate interest (Art. 5/2-f).",
        "Opening the account, providing the service, delivering content to the host’s Drive, support: performance of a contract (Art. 5/2-c).",
        "Invoicing, accounting and requests from authorities: legal obligation (Art. 5/2-ç).",
        "Security of the service, preventing abuse and attacks, error tracking: legitimate interest (Art. 5/2-f).",
        "Face search: explicit consent only (Art. 6/2). Without consent the feature is not used; consent can be withdrawn at any time.",
      ],
      after: ["We do not add your data to marketing lists, sell it or use it for advertising."],
    },
    {
      id: "roller",
      title: "4. Our role for guest data",
      paragraphs: [
        "Guest uploads are saved to the host’s own Google Drive; Mira does not keep copies of these files. For guest content and invitee data, the duties to inform, obtain consent and answer requests under KVKK lie with the host.",
        "Mira processes this data only to provide the service, on the host’s instructions, and takes the technical and organisational measures in KVKK Article 12. As a guest you can contact the host first, or write to us and we will forward your request to the host.",
      ],
    },
    {
      id: "aktarim",
      title: "5. Transfers",
      paragraphs: ["Personal data is shared only with the infrastructure providers the service needs, and only as far as needed:"],
      bullets: [
        `Supabase (database and authentication), server region: ${C.databaseRegion}.`,
        "Vercel (application hosting), USA.",
        "Google (the host’s connected Google Drive and Google sign-in), USA.",
        "Resend (sending contact form emails), USA.",
        "Cloudflare (domain, DNS and email routing), USA.",
        "Competent public authorities, where required by law.",
      ],
      after: ["Transfers abroad are made with the safeguards in KVKK Article 9, including the standard contractual clauses announced by the Board and their notification."],
    },
    {
      id: "saklama",
      title: "6. Retention",
      bullets: [
        "Contact requests: up to 2 years after the request is closed.",
        "Host account and event records: while the account is open; after the service ends, for the export period and statutory retention periods.",
        "Invoices and accounting records: for the period set by law (up to 10 years under Turkish tax and commercial law).",
        "Security logs: up to 1 year.",
        "Face search data: deleted when the host turns the feature off, the guest withdraws consent or the event is deleted.",
      ],
      after: ["Data whose period has ended is deleted, destroyed or anonymised."],
    },
    {
      id: "haklar",
      title: "7. Your rights",
      paragraphs: ["Under KVKK Article 11 you may ask us to:"],
      bullets: [
        "confirm whether your personal data is processed and, if so, give information about it;",
        "tell you the purpose of processing and whether it is used accordingly;",
        "tell you the third parties it is transferred to, in Turkey or abroad;",
        "correct it if incomplete or inaccurate, delete or destroy it where the conditions are met, and notify third parties it was transferred to;",
        "object to a result against you arising solely from automated analysis;",
        "compensate damage caused by unlawful processing.",
      ],
    },
    {
      id: "basvuru",
      title: "8. How to apply",
      paragraphs: [
        `Send your request to ${C.email} from your registered email address, to our KEP address ${C.kep}, or in writing to ${C.address}. Include enough information for us to verify your identity and state your request clearly.`,
        "Requests are answered free of charge within 30 days at the latest. If you are not satisfied with our answer you may complain to the Personal Data Protection Board.",
      ],
    },
    {
      id: "cerezler",
      title: "9. Cookies",
      paragraphs: [
        "We use only cookies strictly needed for the site to work; no advertising or tracking cookies. Vercel Analytics, which we use for visit statistics, sets no cookies and does not track you across sites.",
      ],
      table: {
        head: ["Cookie", "Purpose", "Duration"],
        rows: [
          ["mira_lang", "Remembers your language", "1 year"],
          ["eqr_guest", "Recognises a guest device, shows you your uploads and limits abuse", "180 days"],
          ["sb-…", "Keeps the host signed in (Supabase)", "Until you sign out"],
          ["eqr_drive_oauth", "Completes the Google Drive connection securely", "10 minutes"],
        ],
      },
      after: ["You can delete these cookies in your browser, but some features may then stop working."],
    },
    {
      id: "degisiklik",
      title: "10. Changes",
      paragraphs: ["We may update this notice as the service or the law changes. The current version is always published on this page."],
    },
  ],
};

export const KVKK: Record<"tr" | "en", LegalDoc> = { tr, en };
