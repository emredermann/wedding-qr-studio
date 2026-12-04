"use client";

import { AlertCircle, Armchair, Camera, CheckCircle2, ImagePlus, Loader2, RotateCcw, Trash2, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useMinuteClock } from "@/components/guest/ScheduleCard";
import { trackEvent } from "@/lib/client/analytics";
import { useLang, useT } from "@/lib/i18n/provider";
import { scheduleStatus } from "@/lib/event-extras";
import { ApiError, apiFetch, errorMessage } from "@/lib/client/api";
import { uploadToDrive } from "@/lib/client/drive-upload";
import { analyzePhoto } from "@/lib/faceRecognition";
import {
  classifyMimeType,
  formatBytes,
  inferMimeTypeFromFileName,
  MAX_CONCURRENT_UPLOADS,
  MAX_FILE_SIZE_BYTES,
  normaliseMimeType,
} from "@/lib/media-config";
import type { MediaDto, MediaKind, PublicEventDto } from "@/types/domain";

type ItemStatus = "queued" | "uploading" | "done" | "error";

interface QueueItem {
  id: string;
  file: File;
  kind: MediaKind;
  previewUrl: string | null;
  status: ItemStatus;
  progress: number;
  error: string | null;
  category: string | null;
  challengeId: string | null;
  note: string;
  /** Server id once uploaded. */
  mediaId: string | null;
  /** The guest moved on: this upload can no longer be deleted by them. */
  locked: boolean;
  deleting: boolean;
}

let faceLock: Promise<unknown> = Promise.resolve();

/**
 * Files whose bytes are already on Drive but still wait for face analysis /
 * confirm do not hold a transfer slot. This caps how many items can be in
 * flight in total (transferring + finishing), bounding memory on phones.
 */
const MAX_UPLOADS_IN_FLIGHT = MAX_CONCURRENT_UPLOADS * 3;

/** Face detection is GPU/CPU heavy: run one photo at a time. */
function analyzeSerially(file: File, withFaces: boolean) {
  const run = faceLock.then(() => analyzePhoto(file, withFaces));
  faceLock = run.catch(() => undefined);
  return run;
}

function detectKind(file: File): MediaKind | null {
  const mime = normaliseMimeType(file.type) || inferMimeTypeFromFileName(file.name);
  return mime ? classifyMimeType(mime) : null;
}

export function UploadPanel({
  event,
  guestName,
  tableNo,
  active,
  onUploaded,
  onDeleted,
  onMessage,
  pickedChallenge = null,
}: {
  event: PublicEventDto;
  guestName: string;
  /** A challenge the guest chose on the Tasks card; preselected here (nonce re-applies the same one). */
  pickedChallenge?: { id: string; nonce: number } | null;
  /** Table from the guest's QR card; sent with every upload. */
  tableNo: number | null;
  /** Whether the upload tab is on screen; leaving it locks finished uploads. */
  active: boolean;
  onUploaded: (media: MediaDto) => void;
  /** A finished upload was deleted by the guest (before it was locked). */
  onDeleted: (mediaId: string) => void;
  onMessage: (text: string, variant?: "success" | "error" | "info") => void;
}) {
  const t = useT();
  const { locale } = useLang();
  const percent = (fraction: number) => new Intl.NumberFormat(locale, { style: "percent" }).format(Math.round(fraction * 100) / 100);
  const [items, setItems] = useState<QueueItem[]>([]);
  const [category, setCategory] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  // A pick from the Tasks card preselects that challenge (adjusted during render, no effect).
  const [appliedPick, setAppliedPick] = useState(pickedChallenge);
  if (pickedChallenge !== appliedPick) {
    setAppliedPick(pickedChallenge);
    if (pickedChallenge) setChallengeId(pickedChallenge.id);
  }
  // Program-based preselection: only until the guest picks a category themselves.
  const categoryPickedRef = useRef(false);
  const now = useMinuteClock();
  const programCategory = (() => {
    const { currentId } = scheduleStatus(event.schedule, event.eventDate, now);
    const current = event.schedule.find((item) => item.id === currentId);
    return current?.category && event.categories.includes(current.category) ? current.category : null;
  })();
  useEffect(() => {
    if (!categoryPickedRef.current && programCategory) setCategory(programCategory);
  }, [programCategory]);
  const [note, setNote] = useState("");
  const queueRef = useRef<QueueItem[]>([]);
  const activeRef = useRef(active);
  const startedRef = useRef<Set<string>>(new Set());
  /** Items whose bytes reached Drive; they stay "uploading" until confirmed. */
  const bytesDoneRef = useRef<Set<string>>(new Set());
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const busy = items.some((item) => item.status === "queued" || item.status === "uploading");

  // Leaving the upload tab = moving on: finished uploads can no longer be deleted.
  const lockRef = useRef<(viaBeacon?: boolean) => void>(() => undefined);
  useEffect(() => {
    activeRef.current = active;
    if (!active) lockRef.current();
  }, [active]);
  // Closing or leaving the page locks them too (beacon survives the unload).
  useEffect(() => {
    const onHide = () => lockRef.current(true);
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, []);

  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  useEffect(() => {
    const queue = queueRef;
    return () => {
      for (const item of queue.current) if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    };
  }, []);

  function mutate(updater: (prev: QueueItem[]) => QueueItem[]) {
    queueRef.current = updater(queueRef.current);
    setItems(queueRef.current);
  }

  function patch(id: string, changes: Partial<QueueItem>) {
    mutate((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  async function runUpload(item: QueueItem) {
    patch(item.id, { status: "uploading", progress: 0, error: null });
    try {
      const extras =
        item.kind === "photo" ? analyzeSerially(item.file, event.faceSearchEnabled) : Promise.resolve({});
      const media = await uploadToDrive({
        file: item.file,
        fileName: item.file.name || `${item.kind}-${item.id}`,
        eventSlug: event.slug,
        guestName,
        note: item.note,
        category: item.category,
        challengeId: item.challengeId,
        tableNo,
        extras,
        onProgress: (fraction) => patch(item.id, { progress: fraction }),
        onBytesUploaded: () => {
          // Free the transfer slot now; face analysis + confirm finish in the background.
          bytesDoneRef.current.add(item.id);
          pump();
        },
      });
      // Finishing in the background (guest is on another tab) counts as having moved on.
      const lockNow = !activeRef.current;
      patch(item.id, { status: "done", progress: 1, mediaId: media.id, locked: lockNow });
      if (lockNow) sendLock([media.id]);
      trackEvent("upload_completed", { kind: item.kind });
      onUploaded(media);
    } catch (error) {
      startedRef.current.delete(item.id);
      trackEvent("upload_failed", { kind: item.kind });
      patch(item.id, { status: "error", error: errorMessage(error) });
    } finally {
      bytesDoneRef.current.delete(item.id);
      pump();
    }
  }

  function pump() {
    const inFlight = queueRef.current.filter((item) => item.status === "uploading");
    const transferring = inFlight.filter((item) => !bytesDoneRef.current.has(item.id)).length;
    const free = Math.min(MAX_CONCURRENT_UPLOADS - transferring, MAX_UPLOADS_IN_FLIGHT - inFlight.length);
    if (free <= 0) return;
    const next = queueRef.current
      .filter((item) => item.status === "queued" && !startedRef.current.has(item.id))
      .slice(0, free);
    for (const item of next) {
      startedRef.current.add(item.id);
      void runUpload(item);
    }
    const remaining = queueRef.current.filter((i) => i.status === "queued" || i.status === "uploading").length;
    if (remaining === 0 && queueRef.current.some((i) => i.status === "done")) {
      const failed = queueRef.current.filter((i) => i.status === "error").length;
      if (failed === 0) onMessage(event.requireApproval ? t("Yüklendi! Etkinlik sahibi onayladıktan sonra galeride görünecek.") : t("Tüm dosyalar yüklendi. Teşekkürler!"), "success");
    }
  }

  /** Tells the server these uploads can no longer be deleted by the guest (one-way). */
  function sendLock(ids: string[], viaBeacon = false) {
    if (ids.length === 0) return;
    const body = JSON.stringify({ ids });
    if (viaBeacon && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon("/api/media/lock", new Blob([body], { type: "application/json" }));
      return;
    }
    void apiFetch("/api/media/lock", { method: "POST", json: { ids } }).catch(() => undefined);
  }

  /** The guest continued: lock every finished, still-deletable upload. */
  function lockFinished(viaBeacon = false) {
    const ids = queueRef.current.filter((i) => i.status === "done" && i.mediaId && !i.locked).map((i) => i.mediaId as string);
    if (ids.length === 0) return;
    mutate((prev) => prev.map((i) => (i.mediaId && ids.includes(i.mediaId) ? { ...i, locked: true } : i)));
    sendLock(ids, viaBeacon);
  }

  useEffect(() => {
    lockRef.current = lockFinished;
  });

  async function deleteUploaded(item: QueueItem) {
    if (!item.mediaId || item.locked || item.deleting) return;
    if (!window.confirm(t("Bu dosya silinsin mi? Bu işlem geri alınamaz."))) return;
    patch(item.id, { deleting: true });
    try {
      await apiFetch(`/api/media/${item.mediaId}`, { method: "DELETE" });
      removeItem(item.id);
      onDeleted(item.mediaId);
      trackEvent("upload_deleted", { kind: item.kind });
      onMessage(t("Silindi."), "success");
    } catch (error) {
      const locked = error instanceof ApiError && error.code === "DELETE_LOCKED";
      patch(item.id, { deleting: false, ...(locked ? { locked: true } : {}) });
      onMessage(errorMessage(error), "error");
    }
  }

  function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    // Picking new files means the guest has moved on from the previous ones.
    lockFinished();
    const accepted: QueueItem[] = [];
    let rejected = 0;
    for (const file of Array.from(list)) {
      const kind = detectKind(file);
      if (!kind || kind === "audio") {
        rejected += 1;
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES[kind]) {
        onMessage(t("{name} çok büyük (en fazla {max}).", { name: file.name, max: formatBytes(MAX_FILE_SIZE_BYTES[kind]) }), "error");
        continue;
      }
      accepted.push({
        id: crypto.randomUUID(),
        file,
        kind,
        previewUrl: kind === "photo" ? URL.createObjectURL(file) : null,
        status: "queued",
        progress: 0,
        error: null,
        category,
        challengeId,
        note: note.trim(),
        mediaId: null,
        locked: false,
        deleting: false,
      });
    }
    if (rejected > 0) onMessage(t("{n} dosya desteklenmiyor (yalnızca fotoğraf ve video).", { n: rejected }), "error");
    if (accepted.length === 0) return;
    mutate((prev) => [...accepted, ...prev]);
    setNote("");
    // A challenge applies to the files picked for it, not to every later upload.
    setChallengeId(null);
    pump();
  }

  function retry(id: string) {
    patch(id, { status: "queued", error: null, progress: 0 });
    pump();
  }

  function clearFinished() {
    lockFinished();
    mutate((prev) => {
      for (const item of prev) if (item.status === "done" && item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((item) => item.status !== "done");
    });
  }

  function removeItem(id: string) {
    mutate((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  }

  if (!event.uploadsEnabled) {
    return (
      <div className="rounded-3xl border border-stone-200 bg-surface/80 p-8 text-center text-stone-600">
        {t("Etkinlik sahibi şu anda yeni yüklemeleri kapattı. Galeriye göz atabilirsiniz.")}
      </div>
    );
  }

  const doneCount = items.filter((i) => i.status === "done").length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => cameraRef.current?.click()}
          className="flex flex-col items-center justify-center gap-2 rounded-3xl px-4 py-7 text-white shadow-lg transition active:scale-[0.98]"
          style={{ backgroundColor: "var(--accent)" }}
        >
          <Camera className="h-8 w-8" />
          <span className="text-sm font-medium">{t("Fotoğraf / Video Çek")}</span>
        </button>
        <button
          type="button"
          onClick={() => galleryRef.current?.click()}
          className="flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed px-4 py-7 transition active:scale-[0.98]"
          style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
        >
          <ImagePlus className="h-8 w-8" />
          <span className="text-sm font-medium">{t("Galeriden Seç")}</span>
        </button>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*,video/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*,video/*,.heic,.heif,.mov"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {tableNo !== null && (
        <p className="-mt-2 flex items-center justify-center gap-1 text-[11px] text-stone-500"><Armchair className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden /> {t("Masa {n} · yüklemeleriniz bu masayla işaretlenir", { n: tableNo })}</p>
      )}

      {event.categories.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium text-stone-500">{t("Hangi an? (isteğe bağlı)")}</p>
          <div className="flex flex-wrap gap-2">
            {[null, ...event.categories].map((cat) => (
              <button
                key={cat ?? "_none"}
                type="button"
                onClick={() => {
                  categoryPickedRef.current = true;
                  setCategory(cat);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  category === cat ? "border-transparent text-white" : "border-stone-300 bg-surface text-stone-700"
                }`}
                style={category === cat ? { backgroundColor: "var(--accent)" } : undefined}
              >
                {cat ?? t("Genel")}
              </button>
            ))}
          </div>
        </div>
      )}

      {event.challenges.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium text-stone-500">{t("Bir göreve katıl (isteğe bağlı)")}</p>
          <div className="flex flex-wrap gap-2">
            {event.challenges.map((c) => {
              const active = challengeId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setChallengeId(active ? null : c.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    active ? "border-transparent text-white" : "border-stone-300 bg-surface text-stone-700"
                  }`}
                  style={active ? { backgroundColor: "var(--accent)" } : undefined}
                >
                  {c.title}
                </button>
              );
            })}
          </div>
          {challengeId && <p className="mt-1.5 text-[11px] text-stone-500">{t("Şimdi seçeceğiniz fotoğraflar bu göreve eklenecek.")}</p>}
        </div>
      )}

      <label className="block">
        <span className="mb-2 block text-xs font-medium text-stone-500">{t("Anı notu (isteğe bağlı)")}</span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 500))}
          rows={2}
          placeholder={t("Bu fotoğrafla ilgili kısa bir not bırakın…")}
          className="w-full rounded-2xl border border-stone-300 bg-surface px-4 py-3 text-base outline-none focus:border-stone-500 sm:text-sm"
        />
        <span className="mt-1 block text-right text-[11px] text-stone-400">{note.length}/500 · {t("seçeceğiniz dosyalara eklenir")}</span>
      </label>

      {items.length > 0 && (
        <div className="rounded-3xl border border-stone-200 bg-surface p-3">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-sm font-medium text-stone-800">
              {t("Yüklemeler")} <span className="font-normal text-stone-500">({doneCount}/{items.length})</span>
            </p>
            {doneCount > 0 && (
              <button type="button" onClick={clearFinished} className="text-xs font-medium text-stone-500 hover:text-stone-800">
                {t("Tamamlananları temizle")}
              </button>
            )}
          </div>
          {items.some((i) => i.status === "done" && !i.locked) && (
            <p className="mb-2 px-1 text-[11px] leading-relaxed text-stone-500">
              {t("Yanlış bir şey mi yüklediniz? Devam etmeden önce buradan silebilirsiniz; devam ettikten sonra silinemez.")}
            </p>
          )}
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 rounded-2xl bg-stone-50 p-2">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-200 text-stone-500">
                  {item.previewUrl ? (
                    <img src={item.previewUrl} alt="" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
                  ) : (
                    <Video className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-stone-800">{item.file.name || t("Kamera")}</p>
                  <p className="text-[11px] text-stone-500">
                    {formatBytes(item.file.size)}
                    {item.status === "uploading" && ` · ${percent(item.progress)}`}
                    {item.status === "queued" && ` · ${t("sırada")}`}
                    {item.status === "done" && ` · ${t("yüklendi")}`}
                  </p>
                  {item.status === "error" ? (
                    <p className="mt-0.5 flex items-start gap-1 text-[11px] text-rose-600">
                      <AlertCircle className="mt-px h-3 w-3 shrink-0" />
                      {item.error}
                    </p>
                  ) : (
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-200">
                      <div
                        className="h-full rounded-full transition-[width] duration-200"
                        style={{ width: `${Math.round(item.progress * 100)}%`, backgroundColor: item.status === "done" ? "#16a34a" : "var(--accent)" }}
                      />
                    </div>
                  )}
                </div>
                <div className="shrink-0">
                  {item.status === "uploading" && <Loader2 className="h-5 w-5 animate-spin text-stone-400" />}
                  {item.status === "done" &&
                    (item.locked ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                        <button
                          type="button"
                          onClick={() => void deleteUploaded(item)}
                          disabled={item.deleting}
                          aria-label={t("Yüklemeyi sil")}
                          title={t("Yüklemeyi sil")}
                          className="rounded-full p-1.5 text-stone-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                        >
                          {item.deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        </button>
                      </div>
                    ))}
                  {item.status === "error" && (
                    <div className="flex gap-1">
                      <button type="button" onClick={() => retry(item.id)} aria-label={t("Tekrar dene")} className="rounded-full p-1.5 text-stone-600 hover:bg-stone-200">
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => removeItem(item.id)} aria-label={t("Kaldır")} className="rounded-full p-1.5 text-stone-600 hover:bg-stone-200">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-center text-[11px] leading-relaxed text-stone-500">
        {t("Fotoğraflarınız orijinal kalitede, sıkıştırılmadan doğrudan etkinlik sahibinin Google Drive arşivine yüklenir.")}
        {event.faceSearchEnabled && event.galleryPublic && ` ${t("“Beni Bul” için yüz analizi yalnızca telefonunuzda yapılır.")}`}
      </p>
    </div>
  );
}
