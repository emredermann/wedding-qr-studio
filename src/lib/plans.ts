/**
 * Service status. Mira is a service the team sets up for each customer, so a
 * host account is "free" (co-host access only) unless the admin put it on
 * "pro" — shown to people as the active Mira service —
 * (`npm run user -- plan <kullanici-adi> pro [YYYY-MM-DD]`), which writes
 * `app_metadata.plan` (+ optional `plan_until`) in Supabase Auth. There is no
 * online payment. Co-hosts act under the event owner's service. The internal
 * value stays "pro" so stored metadata keeps working; the UI never shows it.
 *
 * Dependency-free so `node --test` can load it directly.
 */
export const PLANS = ["free", "pro"] as const;
export type Plan = (typeof PLANS)[number];

/**
 * What needs the active Mira service: creating events, changing an event's
 * settings (incl. brand kit, share frame and co-hosts) and managing
 * invitations (guests can still answer links already sent). Everything else —
 * moderation, gallery, QR cards, seating, highlights, photobook, report,
 * deleting an event — works on every package.
 */
export const PRO_FEATURES = ["createEvent", "editSettings", "invitations"] as const;
export type ProFeature = (typeof PRO_FEATURES)[number];

const FEATURES: Record<Plan, ReadonlySet<ProFeature>> = {
  free: new Set(),
  pro: new Set(PRO_FEATURES),
};

export function hasFeature(plan: Plan, feature: ProFeature): boolean {
  return FEATURES[plan].has(feature);
}

/** A host's service: active ("pro") until `until`, or lapsed after it ended. */
export interface ServiceStatus {
  plan: Plan;
  /** Last day of the service (YYYY-MM-DD), when one was set. */
  until: string | null;
  /** The service was set up but its end date has passed. */
  lapsed: boolean;
}

/**
 * Reads the service from Supabase `app_metadata` (only the service role can
 * write it). An expired `plan_until` (end of that day, UTC) falls back to free.
 */
export function serviceFromMetadata(metadata: unknown, now: Date = new Date()): ServiceStatus {
  const meta = metadata && typeof metadata === "object" ? (metadata as Record<string, unknown>) : {};
  if (meta.plan !== "pro") return { plan: "free", until: null, lapsed: false };
  if (typeof meta.plan_until === "string" && /^\d{4}-\d{2}-\d{2}$/.test(meta.plan_until)) {
    const until = new Date(`${meta.plan_until}T23:59:59.999Z`);
    if (!Number.isNaN(until.getTime())) {
      return until < now ? { plan: "free", until: meta.plan_until, lapsed: true } : { plan: "pro", until: meta.plan_until, lapsed: false };
    }
  }
  return { plan: "pro", until: null, lapsed: false };
}

export function planFromMetadata(metadata: unknown, now: Date = new Date()): Plan {
  return serviceFromMetadata(metadata, now).plan;
}
