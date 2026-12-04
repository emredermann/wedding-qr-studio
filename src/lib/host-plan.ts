import "server-only";

import { jsonError } from "@/lib/api/http";
import { hasFeature, serviceFromMetadata, type Plan, type ProFeature, type ServiceStatus } from "@/lib/plans";
import { getAdminDb } from "@/lib/supabase/server";

/**
 * Service status of a host account, read from Supabase Auth `app_metadata`. Guest
 * pages ask for the event owner's package on every load, so answers are
 * cached per instance for a minute; a lookup failure counts as free (never
 * blocks the page).
 */
const TTL_MS = 60_000;
const cache = new Map<string, { service: ServiceStatus; at: number }>();

export async function serviceForUser(userId: string): Promise<ServiceStatus> {
  const hit = cache.get(userId);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.service;
  let service: ServiceStatus = { plan: "free", until: null, lapsed: false };
  try {
    const { data, error } = await getAdminDb().auth.admin.getUserById(userId);
    if (!error) service = serviceFromMetadata(data.user?.app_metadata);
  } catch (error) {
    console.warn("[host-plan] lookup failed, treating as free", error);
  }
  if (cache.size > 5000) cache.clear();
  cache.set(userId, { service, at: Date.now() });
  return service;
}

export async function planForUser(userId: string): Promise<Plan> {
  return (await serviceForUser(userId)).plan;
}

const PRO_REQUIRED: Record<ProFeature, string> = {
  createEvent: "Yeni etkinlik açmak için Mira hizmeti gerekir. Mira ekibiyle iletişime geçin.",
  editSettings: "Etkinlik ayarları, Mira hizmeti aktifken değiştirilebilir.",
  invitations: "Davetiye modülü Mira hizmetine dahildir.",
};

/**
 * 403 response when `userId` (the event owner, or the creator) has no active
 * service with `feature`; null when allowed. Co-hosts act under the owner's service.
 */
export async function proRequired(userId: string, feature: ProFeature) {
  if (hasFeature(await planForUser(userId), feature)) return null;
  return jsonError(403, "PRO_REQUIRED", PRO_REQUIRED[feature]);
}
