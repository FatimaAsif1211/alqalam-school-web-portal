import { getRedis } from "./redis.js";
import { checkRateLimit } from "./rate-limit.js";

export async function checkRateLimitShared(key, maxAttempts, windowMs) {
  const redis = getRedis();
  if (!redis) return checkRateLimit(key, maxAttempts, windowMs);

  const redisKey = `ratelimit:${key}`;
  try {
    const results = await redis
      .multi()
      .set(redisKey, 0, "PX", windowMs, "NX")
      .incr(redisKey)
      .pttl(redisKey)
      .exec();

    const failed = results.find(([err]) => err);
    if (failed) throw failed[0];

    const count = results[1][1];
    const ttlMs = results[2][1];
    const allowed = count <= maxAttempts;

    return {
      allowed,
      remaining: Math.max(0, maxAttempts - count),
      retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil(ttlMs / 1000)),
    };
  } catch (err) {
    console.error("[Rate limit]:", err.message);
    return checkRateLimit(key, maxAttempts, windowMs);
  }
}