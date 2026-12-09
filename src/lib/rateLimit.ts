const MAX_BUCKETS = 2000;
const buckets = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function pruneIfNeeded(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [k, v] of buckets.entries()) {
    if (now >= v.resetAt) buckets.delete(k);
    if (buckets.size < MAX_BUCKETS) return;
  }
  const firstKey = buckets.keys().next().value;
  if (firstKey) buckets.delete(firstKey);
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean } {
  const now = Date.now();
  const existing = buckets.get(key);
  if (existing && now < existing.resetAt) {
    if (existing.count >= limit) return { allowed: false };
    existing.count += 1;
    return { allowed: true };
  }
  pruneIfNeeded(now);
  buckets.set(key, { count: 1, resetAt: now + windowMs });
  return { allowed: true };
}

export function recordFailedAttempt(key: string, windowMs: number) {
  const now = Date.now();
  const existing = buckets.get(key);
  if (existing && now < existing.resetAt) {
    existing.count += 1;
    return;
  }
  pruneIfNeeded(now);
  buckets.set(key, { count: 1, resetAt: now + windowMs });
}

export function isRateLimited(key: string, limit: number): boolean {
  const existing = buckets.get(key);
  if (!existing) return false;
  if (Date.now() >= existing.resetAt) {
    buckets.delete(key);
    return false;
  }
  return existing.count >= limit;
}

export function clearRateLimit(key: string) {
  buckets.delete(key);
}
