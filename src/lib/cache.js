import { NextResponse } from "next/server";
import { getRedis } from "./redis.js";

const VERSION_KEY = "public:version";
const DEFAULT_TTL_SECONDS = 60;

export function withCache(handler, ttlSeconds = DEFAULT_TTL_SECONDS) {
  return async function cachedGet(request) {
    const redis = getRedis();
    const url = request ? new URL(request.url) : null;

    if (!redis || url?.searchParams.get("search")) return handler(request);

    let key = null;
    try {
      const version = (await redis.get(VERSION_KEY)) || "0";
      url?.searchParams.sort();
      const path = url ? `${url.pathname}?${url.searchParams}` : handler.cacheName;
      key = `public:v${version}:${path}`;

      const hit = await redis.get(key);
      if (hit) {
        return NextResponse.json(JSON.parse(hit), { headers: { "X-Cache": "HIT" } });
      }
    } catch (err) {
      console.error("[Cache read]:", err.message);
    }

    const response = await handler(request);

    if (key && response.status === 200) {
      try {
        const body = await response.clone().text();
        await redis.set(key, body, "EX", ttlSeconds);
        response.headers.set("X-Cache", "MISS");
      } catch (err) {
        console.error("[Cache write]:", err.message);
      }
    }

    return response;
  };
}

export async function clearPublicCache() {
  const redis = getRedis();
  if (!redis) return;
  try {
    await redis.incr(VERSION_KEY);
  } catch (err) {
    console.error("[Cache clear]:", err.message);
  }
}

export function invalidatesPublicCache(handler) {
  return async function writeAndInvalidate(request, context) {
    const response = await handler(request, context);
    if (response.ok) await clearPublicCache();
    return response;
  };
}