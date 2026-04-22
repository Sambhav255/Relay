import { kv } from "@vercel/kv";

let hasWarnedMissingKv = false;

function isKvConfigured(): boolean {
  return Boolean(process.env.KV_URL || (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN));
}

function warnMissingKvOnce(): void {
  if (hasWarnedMissingKv) {
    return;
  }
  hasWarnedMissingKv = true;
  console.warn(
    "[relay:data] Vercel KV environment variables are not set; cache reads/writes are disabled in local mode.",
  );
}

/**
 * Reads a typed value from KV cache.
 */
export async function getCached<T>(key: string): Promise<T | null> {
  if (!isKvConfigured()) {
    warnMissingKvOnce();
    return null;
  }

  const value = await kv.get<T>(key);
  return value ?? null;
}

/**
 * Writes a typed value to KV cache with a TTL.
 */
export async function setCached<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
  if (!isKvConfigured()) {
    warnMissingKvOnce();
    return;
  }

  await kv.set(key, value, { ex: ttlSeconds });
}

/**
 * Invalidates cache entries for a key or pattern (best effort).
 */
export async function invalidate(pattern: string): Promise<void> {
  if (!isKvConfigured()) {
    warnMissingKvOnce();
    return;
  }

  await kv.del(pattern);
}
