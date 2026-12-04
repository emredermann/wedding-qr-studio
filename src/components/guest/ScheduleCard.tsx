"use client";

import { CalendarDays, Camera, ChevronDown, Hourglass, PartyPopper } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { ScheduleIcon } from "@/components/ui/ScheduleIcon";

import { formatMinutes, programPhase, type ProgramPhase, type ScheduleItem } from "@/lib/event-extras";
import type { Lang } from "@/lib/i18n/config";
import { useLang, useT, type TFunction } from "@/lib/i18n/provider";

/** Re-renders once a minute so "now" / "next" follow the clock on the event day. */
export function useMinuteClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

const HEAD_ICON = "h-5 w-5";

function headline(
  phase: ProgramPhase,
  schedule: ScheduleItem[],
  t: TFunction,
  lang: Lang,
  label: string,
): { icon: ReactNode; eyebrow: string; title: string; chip: string | null; sub?: string } {
  const find = (id: string) => schedule.find((item) => item.id === id)!;
  switch (phase.kind) {
    case "countdown":
      return {
        icon: phase.days === 1 ? <PartyPopper className={HEAD_ICON} strokeWidth={1.5} /> : <Hourglass className={HEAD_ICON} strokeWidth={1.5} />,
        eyebrow: label,
        title: phase.days === 1 ? t("Büyük gün yarın!") : t("Büyük güne {n} gün kaldı", { n: phase.days }),
        chip: t("{n} durak", { n: schedule.length }),
      };
    case "warmup": {
      const next = find(phase.nextId);
      return { icon: <ScheduleIcon item={next} className={HEAD_ICON} />, eyebrow: t("Birazdan başlıyoruz"), title: next.title, chip: formatMinutes(phase.minutesToNext, lang) };
    }
    case "live": {
      const current = find(phase.currentId);
      const next = find(phase.nextId);
      return {
        icon: <ScheduleIcon item={current} className={HEAD_ICON} />,
        eyebrow: t("Şimdi"),
        title: current.title,
        chip: null,
        sub: t("Sıradaki {item} · {time}", { item: next.title, time: formatMinutes(phase.minutesToNext, lang) }),
      };
    }
    case "finale": {
      const current = find(phase.currentId);
      return { icon: <ScheduleIcon item={current} className={HEAD_ICON} />, eyebrow: t("Son durak"), title: current.title, chip: null, sub: t("Gece daha bitmedi") };
    }
    default:
      return {
        icon: <CalendarDays className={HEAD_ICON} strokeWidth={1.5} />,
        eyebrow: label,
        title: `${schedule[0].time} ${schedule[0].title}`,
        chip: schedule.length > 1 ? `+${schedule.length - 1}` : null,
      };
  }
}

/**
 * Guest program card: a "now playing" header (live countdown + progress to the
 * next item on the event day) that expands into a ruled timetable. Hidden when
 * the host set no schedule.
 */
export function ScheduleCard({
  schedule,
  eventDate,
  onShareMoment,
  label,
  now: nowOverride,
}: {
  schedule: ScheduleItem[];
  /** Card name from the event preset ("Gecenin Akışı", "Etkinlik Akışı"); defaults to "Program". */
  label?: string;
  eventDate: string | null;
  /** Opens the upload screen (the current item's category is preselected there). */
  onShareMoment?: () => void;
  /** Fixed clock for previews/tests; defaults to the device clock. */
  now?: Date;
}) {
  const t = useT();
  const { lang } = useLang();
  const clock = useMinuteClock();
  const now = nowOverride ?? clock;
  const [open, setOpen] = useState(false);
  if (schedule.length === 0) return null;

  const phase = programPhase(schedule, eventDate, now);
  const head = headline(phase, schedule, t, lang, label ?? t("Program"));
  const onAir = phase.kind === "live" || phase.kind === "finale";
  const currentId = onAir ? phase.currentId : null;
  const currentIndex = currentId ? schedule.findIndex((item) => item.id === currentId) : -1;

  return (
    <section className="mb-5 overflow-hidden rounded-3xl border border-stone-200 bg-surface">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-stone-100 text-stone-700" aria-hidden>
          {head.icon}
          {onAir && (
            <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full rounded-full opacity-60 motion-safe:animate-ping" style={{ backgroundColor: "var(--accent)" }} />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-surface" style={{ backgroundColor: "var(--accent)" }} />
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-medium text-stone-500" style={onAir ? { color: "var(--accent)" } : undefined}>
            {head.eyebrow}
          </span>
          <span className="block truncate text-sm font-medium text-stone-900">{head.title}</span>
          {head.sub && <span className="block truncate text-xs text-stone-500">{head.sub}</span>}
        </span>
        {head.chip && <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium tabular-nums text-stone-700">{head.chip}</span>}
        <ChevronDown className={`h-4 w-4 shrink-0 text-stone-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {phase.kind === "live" && (
        <div className="h-1 bg-stone-100" role="progressbar" aria-label={t("Sıradaki etkinliğe kalan süre")} aria-valuenow={Math.round(phase.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full transition-[width] duration-1000" style={{ width: `${phase.progress * 100}%`, backgroundColor: "var(--accent)" }} />
        </div>
      )}

      {open && (
        // A ruled timetable: one row an item, a finished row muted (never struck through).
        <ol className="border-t border-stone-200 px-4">
          {schedule.map((item, index) => {
            const isCurrent = item.id === currentId;
            const isPast = currentIndex >= 0 && index < currentIndex;
            const isNext = (phase.kind === "live" || phase.kind === "warmup") && item.id === phase.nextId;
            return (
              <li
                key={item.id}
                className="grid grid-cols-[2.75rem_1rem_minmax(0,1fr)] items-baseline gap-x-3 border-b border-stone-100 py-3 last:border-b-0"
              >
                <span className={`text-xs tabular-nums ${isPast ? "text-stone-400" : "text-stone-500"}`} style={isCurrent ? { color: "var(--accent)" } : undefined}>
                  {item.time}
                </span>
                <span className={`translate-y-[3px] ${isPast ? "text-stone-300" : "text-stone-500"}`} style={isCurrent ? { color: "var(--accent)" } : undefined} aria-hidden>
                  <ScheduleIcon item={item} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className={`font-serif text-[15px] leading-snug ${isPast ? "text-stone-400" : "text-stone-900"}`}>{item.title}</span>
                    {isCurrent && (
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-medium text-white" style={{ backgroundColor: "var(--accent)" }}>
                        {t("şimdi")}
                      </span>
                    )}
                    {isNext && <span className="text-[11px] text-stone-500">{t("sıradaki · {time}", { time: formatMinutes(phase.minutesToNext, lang) })}</span>}
                  </div>
                  {isCurrent && onShareMoment && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onShareMoment();
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white shadow-sm"
                      style={{ backgroundColor: "var(--accent)" }}
                    >
                      <Camera className="h-3.5 w-3.5" /> {t("Bu anı paylaş")}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
