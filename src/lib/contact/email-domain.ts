import "server-only";

import { resolve4, resolve6, resolveMx } from "node:dns/promises";

/**
 * Can this email's domain receive mail at all? True when the domain has MX
 * records, or (RFC 5321 fallback) an A / AAAA record. Only a definite "no such
 * domain / no records" answer counts as false; timeouts and resolver errors
 * count as true so a DNS hiccup never blocks a real person. Answers are cached
 * per instance for an hour.
 */
const TTL_MS = 60 * 60 * 1000;
const cache = new Map<string, { ok: boolean; at: number }>();
const NO_RECORDS = new Set(["ENOTFOUND", "ENODATA", "ENONAME", "NXDOMAIN"]);

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([promise, new Promise<T>((_, reject) => setTimeout(() => reject(Object.assign(new Error("timeout"), { code: "ETIMEOUT" })), ms))]);
}

async function hasRecords(lookup: () => Promise<unknown[]>): Promise<boolean | null> {
  try {
    return (await withTimeout(lookup(), 3000)).length > 0;
  } catch (error) {
    const code = (error as { code?: string }).code ?? "";
    return NO_RECORDS.has(code) ? false : null; // null = unknown
  }
}

export async function emailDomainAcceptsMail(email: string): Promise<boolean> {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  const hit = cache.get(domain);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.ok;
  let ok: boolean;
  const mx = await hasRecords(() => resolveMx(domain));
  if (mx !== false) ok = true;
  else {
    const [a, aaaa] = await Promise.all([hasRecords(() => resolve4(domain)), hasRecords(() => resolve6(domain))]);
    ok = a !== false || aaaa !== false;
  }
  if (cache.size > 2000) cache.clear();
  cache.set(domain, { ok, at: Date.now() });
  return ok;
}
