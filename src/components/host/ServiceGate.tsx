"use client";

import { Lock, Mail } from "lucide-react";
import Link from "next/link";

import { BRAND } from "@/lib/brand";
import { useT } from "@/lib/i18n/provider";

/**
 * Shown in place of a feature that needs the active Mira service. Mira is a
 * service the team sets up per customer (not an upgrade tier), so this points
 * to the team rather than to a checkout.
 */
export function ServiceLock({ text }: { text: string }) {
  const t = useT();
  // Without a configured sales link, the contact form takes the request.
  const contact = BRAND.salesContact;
  const brand = BRAND.name;
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-900 text-white">
        <Lock className="h-4 w-4" />
      </span>
      <div className="min-w-0 text-sm">
        <p className="font-medium text-stone-900">{t("Bu özellik {brand} hizmetine dahil", { brand })}</p>
        <p className="mt-0.5 text-xs text-stone-600">{text}</p>
        {contact ? (
          <a
            href={contact}
            target={contact.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="mt-2 inline-flex rounded-full bg-stone-900 px-3 py-1.5 text-xs font-medium text-white"
          >
            {t("{brand} ekibiyle görüşün", { brand })}
          </a>
        ) : (
          <>
            <p className="mt-1 text-xs text-stone-500">{t("Hizmetinizi {brand} ekibi tanımlar. Formu doldurun, size dönelim.", { brand })}</p>
            <Link href="/iletisim?kaynak=hizmet" className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-3.5 py-2 text-xs font-medium text-white">
              <Mail className="h-3.5 w-3.5" /> {t("{brand} ekibine ulaşın", { brand })}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
