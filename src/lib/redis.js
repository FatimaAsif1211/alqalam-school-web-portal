import Redis from "ioredis";

export function getRedis() {
  const url = process.env.REDIS_URL;
  if (!url) return null;

  if (!global.redisClient) {
    global.redisClient = new Redis(url, {
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
      commandTimeout: 1000,
    });
    global.redisClient.on("error", (err) => {
      console.error("[Redis]:", err.message);
    });
  }

  return global.redisClient;
}