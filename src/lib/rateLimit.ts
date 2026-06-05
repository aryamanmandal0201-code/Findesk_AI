// Simple in-memory rate limiter (token bucket per IP)
// Allows up to MAX_REQUESTS per WINDOW_MS per IP

const MAX_REQUESTS = 10;
const WINDOW_MS = 60 * 1000; // 1 minute

interface Bucket {
  count: number;
  resetAt: number;
}

const store = new Map<string, Bucket>();

export function getRateLimitInfo(ip: string): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now();
  let bucket = store.get(ip);

  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + WINDOW_MS };
    store.set(ip, bucket);
  }

  const remaining = Math.max(0, MAX_REQUESTS - bucket.count);
  const resetIn = Math.ceil((bucket.resetAt - now) / 1000);

  if (bucket.count >= MAX_REQUESTS) {
    return { allowed: false, remaining: 0, resetIn };
  }

  bucket.count += 1;
  return { allowed: true, remaining: remaining - 1, resetIn };
}
