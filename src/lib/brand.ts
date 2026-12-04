/** Single source of truth for the product's name, voice and brand colours. */
export const BRAND = {
  name: "Mira",
  tagline: "mīrus / mīra : Hayranlık uyandıran, harika, olağanüstü ve mucizevi.",
  description:
    "Düğün, kurumsal etkinlik, doğum günü ya da festival: misafirleriniz QR kodu okutur; fotoğraf, video ve mesajlarını uygulama indirmeden orijinal kalitede sizin Google Drive’ınıza bırakır. Canlı ekran, fotoğraf görevleri, sesli anı defteri, dijital davetiye ve QR kart tasarlayıcı tek bir yerde.",
  colors: {
    ink: "#1F1C19",
    paper: "#F8F6F3",
    guestbookInk: "#2E5689",
  },
  /** Default accent for new events' guest pages (quiet ink; AA contrast with white text). */
  defaultEventColor: "#1f1c19",
  /** "Talk to the team" target (service requests) (mailto: or https:), from NEXT_PUBLIC_SALES_CONTACT; empty = no link. */
  salesContact: process.env.NEXT_PUBLIC_SALES_CONTACT ?? "",
  /** Folder created in each connected Google Drive. */
  driveFolderName: "Mira",
} as const;
