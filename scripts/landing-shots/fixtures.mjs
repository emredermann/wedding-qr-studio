/**
 * Sample events for the landing screenshots: what a host would really set up.
 * Names, programmes and challenges are plausible; nothing here is shown as a
 * claim about real customers.
 */
const now = Date.now();
const ago = (min) => new Date(now - min * 60_000).toISOString();

const GUESTS = ["Ayşe", "Mert", "Zeynep", "Can", "Selin", "Deniz", "Ece", "Baran", "Nil", "Emre", "Defne", "Kerem"];

function media(count, offset = 0) {
  return Array.from({ length: count }, (_, i) => ({
    id: `m${offset + i}`,
    fileId: `f${offset + i}`,
    kind: "photo",
    mimeType: "image/jpeg",
    sizeBytes: 3_400_000 + i * 81_000,
    originalName: `IMG_${4812 + i}.jpg`,
    guestName: GUESTS[(i + offset) % GUESTS.length],
    note: null,
    category: null,
    challengeId: null,
    tableNo: null,
    isGuestbook: false,
    status: "approved",
    width: i % 3 === 1 ? 1200 : 900,
    height: i % 3 === 1 ? 900 : 1200,
    createdAt: ago(3 + i * 4),
    publishedAt: ago(3 + i * 4),
    heartCount: [24, 18, 15, 11, 9, 7, 6, 4, 3, 2, 2, 1][i % 12],
    heartedByMe: i === 1,
  }));
}

const base = {
  albumOpen: true,
  welcomeMessage: null,
  categories: [],
  uploadsEnabled: true,
  requireApproval: false,
  galleryPublic: true,
  faceSearchEnabled: false,
  guestbookEnabled: true,
  tableNumbers: false,
  plan: "pro",
  brand: null,
  shareFrame: { style: "classic", text: null, guestShare: true, showLogo: true },
};

export const EVENTS = [
  {
    guestName: "Ayşe",
    event: {
      ...base,
      slug: "elif-can",
      title: "Elif & Can",
      coupleNames: "Elif & Can",
      eventDate: "2026-09-12",
      welcomeMessage: "Bu gece bizimle olduğunuz için teşekkür ederiz. Çektiğiniz her kareyi burada görmek isteriz.",
      themeColor: "#8a6a3f",
      themeId: "elegant",
      eventType: "wedding",
      modules: { schedule: true, challenges: true },
      schedule: [
        { id: "s1", time: "19:00", title: "Karşılama", category: null },
        { id: "s2", time: "20:30", title: "Nikâh", category: null },
        { id: "s3", time: "21:00", title: "İlk dans", category: null },
        { id: "s4", time: "22:30", title: "Pasta", category: null },
      ],
      challenges: [
        { id: "c1", title: "Masanızla bir kare" },
        { id: "c2", title: "Gelin ve damatla bir selfie" },
        { id: "c3", title: "Dans pistinden bir an" },
      ],
    },
    media: media(18),
    guestbook: [
      { id: "g1", guestName: "Zeynep", message: "Sizi böyle mutlu görmek çok güzel. Nice yıllara!", status: "approved", createdAt: ago(12), publishedAt: ago(12) },
      { id: "g2", guestName: "Mert", message: "Muhteşem bir geceydi, ilk dans hâlâ aklımda.", status: "approved", createdAt: ago(30), publishedAt: ago(30) },
    ],
    leaderboard: { totalChallenges: 3, players: 14, me: null, top: [
      { rank: 1, name: "Selin", completed: 3, shots: 7 },
      { rank: 2, name: "Baran", completed: 3, shots: 5 },
      { rank: 3, name: "Ayşe", completed: 2, shots: 4 },
    ] },
    shots: [{ name: "guest-wedding" }, { name: "guest-wedding-gallery", tab: "Galeri" }],
  },
];
