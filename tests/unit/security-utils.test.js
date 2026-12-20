/** @jest-environment node */

import {
  sanitizeNoSqlInput,
  escapeRegex,
  isValidObjectId,
} from "@/lib/sanitize";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  hashPassword,
  comparePassword,
  signJwtToken,
  verifyJwtToken,
  revokeToken,
  isTokenRevoked,
} from "@/lib/auth";

describe("Security & Utility Helpers", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || "unit_test_jwt_secret_minimum_32_characters_long";
  });

  it("strips MongoDB NoSQL injection operators and dotted keys", () => {
    const dirty = {
      email: "admin@alqalam.edu",
      $gt: "",
      "profile.role": "superadmin",
      nested: { $ne: null, safe: "ok" },
    };
    expect(sanitizeNoSqlInput(dirty)).toEqual({
      email: "admin@alqalam.edu",
      nested: { safe: "ok" },
    });
  });

  it("escapes regex special characters and validates ObjectIds", () => {
    expect(escapeRegex("Science (2026)?")).toBe("Science\\ \\(2026\\)\\?");
    expect(isValidObjectId("507f1f77bcf86cd799439011")).toBe(true);
    expect(isValidObjectId("invalid-id")).toBe(false);
  });

  it("enforces sliding-window rate limits per key", () => {
    const key = `unit-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);

    const fakeReq = { headers: new Headers({ "x-forwarded-for": "10.0.0.5, 10.0.0.6" }) };
    expect(getClientIp(fakeReq)).toBe("10.0.0.5");
  });

  it("hashes passwords with bcrypt and signs/verifies/revokes admin JWTs", async () => {
    const hash = await hashPassword("AlQalamSecure123!");
    expect(hash).not.toBe("AlQalamSecure123!");
    expect(await comparePassword("AlQalamSecure123!", hash)).toBe(true);
    expect(await comparePassword("WrongPass!", hash)).toBe(false);

    const token = signJwtToken({
      userId: "507f1f77bcf86cd799439011",
      email: "admin@alqalam.edu",
      role: "admin",
      tokenVersion: 0,
    });
    const decoded = verifyJwtToken(token);
    expect(decoded.email).toBe("admin@alqalam.edu");
    expect(isTokenRevoked(token)).toBe(false);

    revokeToken(token);
    expect(isTokenRevoked(token)).toBe(true);
  });
});
