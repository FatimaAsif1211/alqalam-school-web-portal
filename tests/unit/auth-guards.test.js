/** @jest-environment node */

import jwt from "jsonwebtoken";

const mockFindById = jest.fn();
jest.mock("@/lib/db", () => ({ connectToDatabase: jest.fn(async () => ({})) }));
jest.mock("@/models", () => ({
  User: {
    findById: (...args) => ({
      select: () => mockFindById(...args),
    }),
  },
}));

import {
  extractBearerToken,
  requireAdminAuth,
  requireActiveAdmin,
  signJwtToken,
  verifyJwtToken,
  revokeToken,
  isTokenRevoked,
  getJwtExpiresIn,
  AuthError,
} from "@/lib/auth";

const reqWith = (authorization) => ({
  headers: new Headers(authorization === undefined ? {} : { authorization }),
});

const payload = {
  userId: "507f1f77bcf86cd799439011",
  email: "admin@alqalam.edu",
  role: "admin",
  tokenVersion: 0,
};

describe("auth guards", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "unit_test_jwt_secret_minimum_32_characters_long";
  });
  beforeEach(() => mockFindById.mockReset());

  describe("extractBearerToken", () => {
    it("extracts a well-formed bearer token (case-insensitive scheme)", () => {
      expect(extractBearerToken(reqWith("Bearer abc.def.ghi"))).toBe("abc.def.ghi");
      expect(extractBearerToken(reqWith("bearer   tok"))).toBe("tok");
    });

    it.each([
      ["missing header", undefined],
      ["wrong scheme", "Basic abc"],
      ["token only", "abc"],
      ["extra segments", "Bearer a b"],
      ["empty bearer", "Bearer "],
    ])("returns null for %s", (_label, header) => {
      expect(extractBearerToken(reqWith(header))).toBeNull();
    });
  });

  describe("JWT helpers", () => {
    it("exposes the configured expiry", () => {
      expect(typeof getJwtExpiresIn()).toBe("string");
    });

    it("verifyJwtToken rejects tampered, expired, wrong-secret and non-admin tokens", () => {
      const good = signJwtToken(payload);
      expect(verifyJwtToken(good)).toMatchObject({ email: payload.email });
      expect(verifyJwtToken(good + "x")).toBeNull();
      expect(verifyJwtToken("garbage")).toBeNull();

      const wrongSecret = jwt.sign(payload, "another_secret_value_that_is_long_enough");
      expect(verifyJwtToken(wrongSecret)).toBeNull();

      const expired = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: -10 });
      expect(verifyJwtToken(expired)).toBeNull();

      const nonAdmin = jwt.sign({ ...payload, role: "student" }, process.env.JWT_SECRET);
      expect(verifyJwtToken(nonAdmin)).toBeNull();
    });

    it("signJwtToken throws a clear error when JWT_SECRET is missing", () => {
      const saved = process.env.JWT_SECRET;
      delete process.env.JWT_SECRET;
      expect(() => signJwtToken(payload)).toThrow(/JWT_SECRET/);
      process.env.JWT_SECRET = saved;
    });

    it("revokeToken ignores invalid input and isTokenRevoked is false for unknown tokens", () => {
      revokeToken(undefined);
      revokeToken(123);
      expect(isTokenRevoked(undefined)).toBe(false);
      expect(isTokenRevoked("never-seen-token")).toBe(false);
    });

    it("revoked tokens stay revoked until their natural expiry", () => {
      const token = signJwtToken({ ...payload, email: "revoke@alqalam.edu" });
      revokeToken(token);
      expect(isTokenRevoked(token)).toBe(true);
    });

    it("revokes opaque (non-JWT) tokens with a default TTL", () => {
      revokeToken("opaque-token-value");
      expect(isTokenRevoked("opaque-token-value")).toBe(true);
    });

    it("forgets a revoked token once its TTL has passed", () => {
      jest.useFakeTimers();
      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: 60 });
      revokeToken(token);
      expect(isTokenRevoked(token)).toBe(true);
      jest.advanceTimersByTime(61 * 1000);
      expect(isTokenRevoked(token)).toBe(false);
      jest.useRealTimers();
    });
  });

  describe("requireAdminAuth", () => {
    it("returns the payload for a valid admin token", () => {
      const token = signJwtToken(payload);
      expect(requireAdminAuth(reqWith(`Bearer ${token}`))).toMatchObject({ role: "admin" });
    });

    it("throws 401 AuthError when no token is supplied", () => {
      expect.assertions(3);
      try {
        requireAdminAuth(reqWith(undefined));
      } catch (e) {
        expect(e).toBeInstanceOf(AuthError);
        expect(e.statusCode).toBe(401);
        expect(e.name).toBe("AuthError");
      }
    });

    it("throws 401 for an invalid token and for a revoked token", () => {
      expect(() => requireAdminAuth(reqWith("Bearer nonsense"))).toThrow(/Invalid or expired/);

      const token = signJwtToken({ ...payload, email: "revoked2@alqalam.edu" });
      revokeToken(token);
      expect(() => requireAdminAuth(reqWith(`Bearer ${token}`))).toThrow(/revoked/);
    });
  });

  describe("requireActiveAdmin (DB-backed session checks)", () => {
    const bearer = (extra = {}) => `Bearer ${signJwtToken({ ...payload, ...extra })}`;
    const user = (extra = {}) => ({
      _id: { toString: () => payload.userId },
      name: "Admin",
      email: payload.email,
      role: "admin",
      mustChangePassword: false,
      tokenVersion: 0,
      ...extra,
    });

    it("returns the normalised admin for a healthy account", async () => {
      mockFindById.mockResolvedValue(user());
      await expect(requireActiveAdmin(reqWith(bearer({ email: "ok@alqalam.edu" })))).resolves.toEqual({
        userId: payload.userId,
        name: "Admin",
        email: payload.email,
        role: "admin",
        tokenVersion: 0,
      });
    });

    it("rejects with 401 when the user no longer exists", async () => {
      mockFindById.mockResolvedValue(null);
      await expect(requireActiveAdmin(reqWith(bearer({ email: "gone@alqalam.edu" })))).rejects.toMatchObject({
        statusCode: 401,
      });
    });

    it("rejects with 403 when the stored role is not admin", async () => {
      mockFindById.mockResolvedValue(user({ role: "teacher" }));
      await expect(requireActiveAdmin(reqWith(bearer({ email: "r@alqalam.edu" })))).rejects.toMatchObject({
        statusCode: 403,
      });
    });

    it("rejects with 403 when the initial password change is still pending", async () => {
      mockFindById.mockResolvedValue(user({ mustChangePassword: true }));
      await expect(requireActiveAdmin(reqWith(bearer({ email: "m@alqalam.edu" })))).rejects.toMatchObject({
        statusCode: 403,
        message: expect.stringMatching(/password setup/i),
      });
    });

    it("rejects with 401 when the token version is stale (password changed)", async () => {
      mockFindById.mockResolvedValue(user({ tokenVersion: 3 }));
      await expect(
        requireActiveAdmin(reqWith(bearer({ email: "v@alqalam.edu", tokenVersion: 2 })))
      ).rejects.toMatchObject({ statusCode: 401, message: expect.stringMatching(/password was changed/) });
    });

    it("treats a missing tokenVersion as 0 on both sides", async () => {
      mockFindById.mockResolvedValue(user({ tokenVersion: undefined }));
      const token = jwt.sign(
        { userId: payload.userId, email: "n@alqalam.edu", role: "admin" },
        process.env.JWT_SECRET
      );
      await expect(requireActiveAdmin(reqWith(`Bearer ${token}`))).resolves.toMatchObject({
        tokenVersion: 0,
      });
    });
  });
});
