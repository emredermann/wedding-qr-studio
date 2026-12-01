import type { NextRequest } from "next/server";

import { handleRouteError, jsonError, jsonOk, parseJsonBody } from "@/lib/api/http";
import { APPEARANCE_ASSETS, appearanceSchema, brandingMetaWithAppearance, readBranding, type AppearanceInput } from "@/lib/branding";
import { toHostEventDto } from "@/lib/events";
import { requireEventAccess } from "@/lib/host-auth";
import { planForUser, proRequired } from "@/lib/host-plan";
import { hasBrandingColumns } from "@/lib/schema-features";
import { getAdminDb } from "@/lib/supabase/server";
import type { EventRow, HostEventDto } from "@/types/domain";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ eventId: string }> };

/**
 * Event page look: background photo ("cover") and icon. The images live in
 * `event_brand_assets` next to the brand kit; `events.branding` only records
 * that they exist (and the version that busts cached URLs).
 */

/** GET — the saved images as data URLs (for the editor). */
export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const { eventId } = await context.params;
    const owned = await requireEventAccess(eventId);
    if (!owned.ok) return owned.response;
    const meta = readBranding(owned.event.branding);
    const empty: AppearanceInput = { cover: null, icon: null };
    if (!meta || (!meta.hasCover && !meta.hasIcon) || !(await hasBrandingColumns())) return jsonOk({ appearance: empty });
    const { data, error } = await getAdminDb()
      .from("event_brand_assets")
      .select("asset, data")
      .eq("event_id", owned.event.id)
      .in("asset", [...APPEARANCE_ASSETS]);
    if (error) throw new Error(error.message);
    const images = new Map((data as Array<{ asset: string; data: string }>).map((row) => [row.asset, row.data]));
    const appearance: AppearanceInput = {
      cover: meta.hasCover ? (images.get("cover") ?? null) : null,
      icon: meta.hasIcon ? (images.get("icon") ?? null) : null,
    };
    return jsonOk({ appearance });
  } catch (error) {
    return handleRouteError("host:appearance:get", error);
  }
}

/** PUT — replaces the background photo and icon (null removes one). */
export async function PUT(request: NextRequest, context: Ctx) {
  try {
    const { eventId } = await context.params;
    const owned = await requireEventAccess(eventId);
    if (!owned.ok) return owned.response;
    const locked = await proRequired(owned.event.owner_id, "editSettings");
    if (locked) return locked;
    if (!(await hasBrandingColumns())) {
      return jsonError(503, "MIGRATION_REQUIRED", "Arka plan ve ikon için veritabanı güncellemesi (0008) henüz çalıştırılmamış.");
    }

    const body = await parseJsonBody(request, appearanceSchema, 1024 * 1024);
    if (!body.ok) return body.response;
    const input = body.data;
    const db = getAdminDb();
    const now = new Date().toISOString();

    const rows = APPEARANCE_ASSETS.flatMap((asset) => (input[asset] ? [{ event_id: owned.event.id, asset, data: input[asset]!, updated_at: now }] : []));
    if (rows.length > 0) {
      const { error } = await db.from("event_brand_assets").upsert(rows, { onConflict: "event_id,asset" });
      if (error) throw new Error(error.message);
    }
    const removed = APPEARANCE_ASSETS.filter((asset) => !input[asset]);
    if (removed.length > 0) {
      const { error } = await db.from("event_brand_assets").delete().eq("event_id", owned.event.id).in("asset", removed);
      if (error) throw new Error(error.message);
    }

    const branding = brandingMetaWithAppearance(readBranding(owned.event.branding), input);
    const { data, error } = await db.from("events").update({ branding }).eq("id", owned.event.id).select("*").single();
    if (error) throw new Error(error.message);
    const plan = await planForUser(owned.event.owner_id);
    return jsonOk<{ event: HostEventDto }>({ event: toHostEventDto(data as EventRow, owned.role, plan) });
  } catch (error) {
    return handleRouteError("host:appearance:put", error);
  }
}
