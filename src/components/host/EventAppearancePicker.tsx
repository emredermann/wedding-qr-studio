"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { PresetIcon } from "@/components/event/PresetIcon";
import { ui } from "@/components/ui/styles";
import { COVER_MAX_CHARS, ICON_MAX_CHARS, type AppearanceInput } from "@/lib/branding";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { iconFileToDataUrl, photoFileToDataUrl } from "@/lib/client/frame";
import { useT } from "@/lib/i18n/provider";
import type { EventType } from "@/lib/event-presets";
import type { HostEventDto } from "@/types/domain";

export const EMPTY_APPEARANCE: AppearanceInput = { cover: null, icon: null };

/**
 * Background photo and icon of the guest page, with a small preview of how
 * the welcome screen looks. Controlled: used in the "new event" form and in
 * Settings (AppearanceCard).
 */
export function EventAppearancePicker({
  value,
  onChange,
  onError,
  name,
  eventType,
}: {
  value: AppearanceInput;
  onChange: (value: AppearanceInput) => void;
  onError: (text: string) => void;
  name: string;
  eventType: EventType | null;
}) {
  const t = useT();
  const coverInput = useRef<HTMLInputElement>(null);
  const iconInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"cover" | "icon" | null>(null);

  const pick = async (kind: "cover" | "icon", file: File | undefined) => {
    if (!file) return;
    setBusy(kind);
    try {
      const data = kind === "cover" ? await photoFileToDataUrl(file, 1600, COVER_MAX_CHARS) : await iconFileToDataUrl(file, 320, ICON_MAX_CHARS);
      onChange({ ...value, [kind]: data });
    } catch (error) {
      onError(errorMessage(error) || t("Görsel okunamadı. JPG, PNG ya da WebP deneyin."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-wrap items-start gap-4">
      {/* Preview of the guest welcome screen. */}
      <div
        aria-hidden="true"
        className="relative flex h-44 w-28 shrink-0 flex-col items-center justify-end overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-b from-stone-50 to-stone-100 pb-4 shadow-sm"
      >
        {value.cover && (
          <>
            <img src={value.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/25 to-black/60" />
          </>
        )}
        <span className="relative mb-2 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-stone-900 text-white ring-2 ring-white/80">
          {value.icon ? <img src={value.icon} alt="" className="h-full w-full object-cover" /> : <PresetIcon eventType={eventType} className="h-5 w-5" />}
        </span>
        <span className={`relative max-w-full truncate px-2 font-serif text-sm ${value.cover ? "text-white" : "text-stone-900"}`}>{name || t("Etkinlik adı")}</span>
        <span className={`relative mt-2 h-4 w-16 rounded-full ${value.cover ? "bg-white/85" : "bg-stone-900"}`} />
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <span className={ui.label}>{t("Arka plan görseli")}</span>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => coverInput.current?.click()} disabled={busy !== null} className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-1.5 text-xs disabled:opacity-60">
              {busy === "cover" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
              {value.cover ? t("Değiştir") : t("Görsel seç")}
            </button>
            {value.cover && (
              <button type="button" onClick={() => onChange({ ...value, cover: null })} className="rounded-xl px-2 py-1.5 text-xs text-stone-500 hover:bg-stone-100">
                {t("Kaldır")}
              </button>
            )}
          </div>
          <p className={`mt-1 ${ui.hint}`}>{t("Misafir sayfasının arkasında görünür. Dikey ya da kare bir fotoğraf en iyi sonucu verir.")}</p>
          <input
            ref={coverInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              void pick("cover", file);
            }}
          />
        </div>
        <div>
          <span className={ui.label}>{t("Etkinlik ikonu")}</span>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => iconInput.current?.click()} disabled={busy !== null} className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-1.5 text-xs disabled:opacity-60">
              {busy === "icon" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
              {value.icon ? t("Değiştir") : t("İkon seç")}
            </button>
            {value.icon && (
              <button type="button" onClick={() => onChange({ ...value, icon: null })} className="rounded-xl px-2 py-1.5 text-xs text-stone-500 hover:bg-stone-100">
                {t("Kaldır")}
              </button>
            )}
          </div>
          <p className={`mt-1 ${ui.hint}`}>{t("Yuvarlak gösterilir; ortadan kare olarak kırpılır. Monogram, çiftin fotoğrafı ya da logo olabilir.")}</p>
          <input
            ref={iconInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              void pick("icon", file);
            }}
          />
        </div>
      </div>
    </div>
  );
}

/** Settings card: loads, edits and saves the event page look on its own. */
export function AppearanceCard({
  event,
  onSaved,
  onMessage,
}: {
  event: HostEventDto;
  onSaved: (event: HostEventDto) => void;
  onMessage: (text: string, variant?: "success" | "error" | "info") => void;
}) {
  const t = useT();
  const [draft, setDraft] = useState<AppearanceInput | null>(null);
  const [saving, setSaving] = useState(false);
  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    onMessageRef.current = onMessage;
  });

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ appearance: AppearanceInput }>(`/api/host/events/${event.id}/appearance`)
      .then((res) => {
        if (!cancelled) setDraft(res.appearance);
      })
      .catch((error) => {
        if (!cancelled) onMessageRef.current(errorMessage(error), "error");
      });
    return () => {
      cancelled = true;
    };
  }, [event.id]);

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const res = await apiFetch<{ event: HostEventDto }>(`/api/host/events/${event.id}/appearance`, { method: "PUT", json: draft });
      onSaved(res.event);
      onMessage(t("Arka plan ve ikon kaydedildi."), "success");
    } catch (error) {
      onMessage(errorMessage(error), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`space-y-3 ${ui.card}`}>
      <h3 className={ui.sectionTitle}>{t("Arka plan ve ikon")}</h3>
      {!draft ? (
        <div className="flex justify-center py-6 text-stone-400">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : (
        <>
          <EventAppearancePicker
            value={draft}
            onChange={setDraft}
            onError={(text) => onMessage(text, "error")}
            name={event.coupleNames || event.title}
            eventType={event.eventType}
          />
          <button type="button" onClick={save} disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} {t("Arka planı ve ikonu kaydet")}
          </button>
        </>
      )}
    </div>
  );
}
