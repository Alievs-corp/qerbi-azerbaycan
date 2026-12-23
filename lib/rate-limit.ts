// In-memory sliding window. Per server instance: good enough to slow down guessing on a single small site.
const hits = new Map<string, number[]>();

/** Records a hit for `key`; returns false when `limit` hits already happened within `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

/** Forgets the hits for `key`, e.g. after a correct password. */
export const clearLimit = (key: string) => void hits.delete(key);
