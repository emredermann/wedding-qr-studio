/**
 * Browsers send `Origin` on every POST made by script. A request whose Origin
 * is another site (or that the browser marks as cross-site) did not come from
 * our own pages: reject it, so other sites cannot submit forms on a visitor's
 * behalf. Requests with neither header (curl, server-to-server) are left to the
 * other checks (rate limits, validation).
 */
export function isCrossSite(headers: Headers, appUrl = process.env.NEXT_PUBLIC_APP_URL): boolean {
  const origin = headers.get("origin");
  if (origin) {
    let originHost: string;
    try {
      originHost = new URL(origin).host.toLowerCase();
    } catch {
      return true;
    }
    const allowed = new Set<string>();
    const host = (headers.get("x-forwarded-host") ?? headers.get("host"))?.split(",")[0].trim().toLowerCase();
    if (host) allowed.add(host);
    if (appUrl) {
      try {
        allowed.add(new URL(appUrl).host.toLowerCase());
      } catch {
        /* ignore a malformed setting */
      }
    }
    return !allowed.has(originHost);
  }
  return headers.get("sec-fetch-site") === "cross-site";
}
