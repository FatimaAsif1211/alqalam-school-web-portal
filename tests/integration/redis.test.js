/** @jest-environment node */
// Needs a running Redis: REDIS_URL=redis://localhost:6379 npx jest redis
import { getRedis } from "@/lib/redis";
import { withCache, invalidatesPublicCache } from "@/lib/cache";
import { checkRateLimitShared } from "@/lib/redis-rate-limit";

const describeIfRedis = process.env.REDIS_URL ? describe : describe.skip;

describeIfRedis("Redis cache and rate limit", () => {
  afterAll(async () => {
    await getRedis().quit();
  });

  it("serves the second request from cache and refreshes after a write", async () => {
    let dbCalls = 0;
    const GET = withCache(async () => Response.json({ n: ++dbCalls }));
    const request = new Request(`http://localhost/api/test-${Date.now()}`);

    expect((await (await GET(request)).json()).n).toBe(1);
    const second = await GET(request);
    expect(second.headers.get("X-Cache")).toBe("HIT");
    expect((await second.json()).n).toBe(1);

    await invalidatesPublicCache(async () => Response.json({}))(request);
    expect((await (await GET(request)).json()).n).toBe(2);
  });

  it("blocks after the limit", async () => {
    const key = `test:${Date.now()}`;
    expect((await checkRateLimitShared(key, 2, 60_000)).allowed).toBe(true);
    expect((await checkRateLimitShared(key, 2, 60_000)).allowed).toBe(true);
    const blocked = await checkRateLimitShared(key, 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});
