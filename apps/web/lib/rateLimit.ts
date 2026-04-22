const WINDOW_MS = 60_000;
const MAX_REQUESTS = 60;

const requestTimestampsByIp = new Map<string, number[]>();
let lastCleanupAt = 0;

function cleanupExpiredEntries(now: number): void {
  if (now - lastCleanupAt < 10_000) {
    return;
  }
  lastCleanupAt = now;

  for (const [ip, timestamps] of requestTimestampsByIp.entries()) {
    const recent = timestamps.filter((ts) => now - ts < WINDOW_MS);
    if (recent.length === 0) {
      requestTimestampsByIp.delete(ip);
    } else {
      requestTimestampsByIp.set(ip, recent);
    }
  }
}

/**
 * Checks per-IP sliding-window limits (60 requests per 60 seconds).
 */
export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  cleanupExpiredEntries(now);

  const existing = requestTimestampsByIp.get(ip) ?? [];
  const recent = existing.filter((ts) => now - ts < WINDOW_MS);

  if (recent.length >= MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSeconds = oldest ? Math.ceil((WINDOW_MS - (now - oldest)) / 1000) : 1;
    requestTimestampsByIp.set(ip, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  requestTimestampsByIp.set(ip, recent);
  return { allowed: true };
}
