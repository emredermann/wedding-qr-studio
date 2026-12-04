import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Newsreader, Nunito_Sans } from "next/font/google";

import { BRAND } from "@/lib/brand";
import { LanguageProvider } from "@/lib/i18n/provider";
import { getServerLang, getServerT } from "@/lib/i18n/server";
import { siteUrl } from "@/lib/site";

import "./globals.css";

// latin-ext is required for Turkish letters (ğ, ş, İ, ı).
// Interface face: a humanist sans with softly rounded terminals and optical
// sizes, so 12px captions open up and large text stays fine.
const ui = Nunito_Sans({
  variable: "--font-ui",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  display: "swap",
});

// Display face: a gentle reading serif with optical sizes, set light at large
// sizes. The wordmark and landing headlines only (invitation templates use it
// as "display" too). Variable weight, so 300–500 all come from one file.
const display = Newsreader({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getServerT();
  const description = t(BRAND.description);
  return {
    // Absolute URLs for canonical links, the sitemap and social previews.
    metadataBase: new URL(siteUrl()),
    title: {
      // Browser tab shows only the brand name; the tagline stays in social previews.
      default: BRAND.name,
      template: `%s · ${BRAND.name}`,
    },
    applicationName: BRAND.name,
    description,
    keywords: [
      t("QR fotoğraf paylaşımı"),
      t("etkinlik fotoğraf albümü"),
      t("düğün fotoğraf paylaşımı"),
      t("kurumsal etkinlik fotoğrafları"),
      t("doğum günü fotoğraf albümü"),
      t("misafir fotoğraf ve video toplama"),
    ],
    openGraph: { type: "website", siteName: BRAND.name, title: BRAND.name, description, locale: lang === "en" ? "en_US" : "tr_TR" },
    twitter: { card: "summary_large_image", title: BRAND.name, description },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    formatDetection: { telephone: false, email: false, address: false },
    // Search Console ownership (optional): set GOOGLE_SITE_VERIFICATION to the token Google gives.
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f3f4f4",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The language cookie is read on every request, so pages render in the
  // visitor's language from the first byte (Turkish by default).
  const lang = await getServerLang();
  return (
    <html
      lang={lang}
      className={`${ui.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-clip">
        <LanguageProvider initialLang={lang}>{children}</LanguageProvider>
        {/* Vercel Web Analytics (page views) + Speed Insights (Core Web Vitals).
            Both are no-ops outside Vercel and send no data in development. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
