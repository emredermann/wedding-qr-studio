import type { Metadata } from "next";

import { GuestApp } from "@/components/guest/GuestApp";
import { brandFor, readBranding } from "@/lib/branding";
import { findEventBySlug } from "@/lib/events";
import { getServerT } from "@/lib/i18n/server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { t } = await getServerT();
  try {
    const event = await findEventBySlug(slug);
    if (event) {
      const name = event.couple_names || event.title;
      const brand = brandFor(event.slug, readBranding(event.branding));
      return {
        // The event's own icon in the browser tab and on the home screen; its background photo on share cards.
        ...(brand?.iconUrl ? { icons: { icon: brand.iconUrl, apple: brand.iconUrl } } : {}),
        title: name,
        description: t("{name} etkinliğinden fotoğraf, video ve anılarınızı paylaşın.", { name }),
        robots: { index: false, follow: false },
        openGraph: {
          title: t("{name} · Anılarımızı paylaşın", { name }),
          description: t("Uygulama indirmeden, tek dokunuşla yükleyin."),
          ...(brand?.coverUrl ? { images: [{ url: brand.coverUrl }] } : {}),
        },
      };
    }
  } catch {
    // Metadata is best-effort; the page itself reports configuration errors.
  }
  return { title: t("Etkinlik Albümü"), robots: { index: false, follow: false } };
}

export default async function GuestPage({ params }: Props) {
  const { slug } = await params;
  return <GuestApp slug={slug} />;
}
