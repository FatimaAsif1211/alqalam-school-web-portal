/** @jest-environment node */

import { z } from "zod";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { sanitizeNoSqlInput, escapeRegex, isValidObjectId } from "@/lib/sanitize";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { openApiSpec } from "@/lib/openapi";
import { GET as docsGet } from "@/app/api/docs/route";

const mockAuditCreate = jest.fn();
jest.mock("@/models", () => ({
  AuditLog: { create: (...args) => mockAuditCreate(...args) },
}));

describe("API response helpers", () => {
  it("successResponse returns the standard envelope with defaults", async () => {
    const res = successResponse({ id: 1 });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      success: true,
      message: "Operation successful",
      data: { id: 1 },
    });
  });

  it("successResponse supports custom status, message and pagination meta", async () => {
    const res = successResponse([1], "Created", 201, { total: 1, page: 1, limit: 10, totalPages: 1 });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.message).toBe("Created");
    expect(body.meta).toEqual({ total: 1, page: 1, limit: 10, totalPages: 1 });
  });

  it("errorResponse defaults to 400 and omits errors when not provided", async () => {
    const res = errorResponse("Bad input");
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body).toEqual({ success: false, message: "Bad input" });
    expect("errors" in body).toBe(false);
  });

  it("errorResponse includes the errors array when provided", async () => {
    const res = errorResponse("Nope", 403, [{ field: "x", message: "bad" }]);
    expect(res.status).toBe(403);
    expect((await res.json()).errors).toEqual([{ field: "x", message: "bad" }]);
  });

  it("validationErrorResponse maps Zod issues to 422 field errors", async () => {
    const parsed = z.object({ email: z.string().email("Bad email") }).safeParse({ email: "x" });
    const res = validationErrorResponse(parsed.error);
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.message).toBe("Validation failed");
    expect(body.errors).toEqual([{ field: "email", message: "Bad email" }]);
  });

  it("serverErrorResponse never leaks the underlying error message or stack", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = serverErrorResponse(new Error("secret db password in stack"));
    expect(res.status).toBe(500);
    const text = JSON.stringify(await res.json());
    expect(text).not.toMatch(/secret/);
    expect(text).not.toMatch(/stack/i);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("sanitize helpers (extra cases)", () => {
  it("returns primitives and null untouched", () => {
    expect(sanitizeNoSqlInput(null)).toBeNull();
    expect(sanitizeNoSqlInput("text")).toBe("text");
    expect(sanitizeNoSqlInput(42)).toBe(42);
  });

  it("sanitizes operators nested inside arrays", () => {
    expect(sanitizeNoSqlInput({ items: [{ $where: "1", ok: 1 }, "x"] })).toEqual({
      items: [{ ok: 1 }, "x"],
    });
  });

  it("isValidObjectId rejects non-strings and 12-char strings", () => {
    expect(isValidObjectId(undefined)).toBe(false);
    expect(isValidObjectId(123)).toBe(false);
    expect(isValidObjectId("123456789012")).toBe(false);
  });

  it("escapeRegex neutralises regex wildcards", () => {
    const pattern = new RegExp(escapeRegex(".*"));
    expect(pattern.test("abc")).toBe(false);
    expect(pattern.test(".*")).toBe(true);
  });
});

describe("rate-limit helpers (extra cases)", () => {
  afterEach(() => jest.useRealTimers());

  it("reports remaining attempts and a retry-after value once blocked", () => {
    const key = `rl-extra-${Math.random()}`;
    expect(checkRateLimit(key, 3, 60_000)).toEqual({ allowed: true, remaining: 2, retryAfterSeconds: 0 });
    expect(checkRateLimit(key, 3, 60_000).remaining).toBe(1);
    expect(checkRateLimit(key, 3, 60_000).remaining).toBe(0);
    const blocked = checkRateLimit(key, 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(blocked.retryAfterSeconds).toBeLessThanOrEqual(60);
  });

  it("allows requests again after the window has elapsed", () => {
    jest.useFakeTimers();
    const key = `rl-window-${Math.random()}`;
    expect(checkRateLimit(key, 1, 1_000).allowed).toBe(true);
    expect(checkRateLimit(key, 1, 1_000).allowed).toBe(false);
    jest.advanceTimersByTime(1_500);
    expect(checkRateLimit(key, 1, 1_000).allowed).toBe(true);
  });

  it("keeps separate counters per key", () => {
    const a = `rl-a-${Math.random()}`;
    const b = `rl-b-${Math.random()}`;
    expect(checkRateLimit(a, 1, 60_000).allowed).toBe(true);
    expect(checkRateLimit(a, 1, 60_000).allowed).toBe(false);
    expect(checkRateLimit(b, 1, 60_000).allowed).toBe(true);
  });

  it("getClientIp prefers x-forwarded-for, then x-real-ip, then localhost", () => {
    expect(getClientIp({ headers: new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2" }) })).toBe("1.1.1.1");
    expect(getClientIp({ headers: new Headers({ "x-real-ip": "3.3.3.3" }) })).toBe("3.3.3.3");
    expect(getClientIp({ headers: new Headers() })).toBe("127.0.0.1");
  });
});

describe("recordAuditLog", () => {
  let recordAuditLog;
  beforeAll(async () => {
    ({ recordAuditLog } = await import("@/lib/audit"));
  });
  beforeEach(() => mockAuditCreate.mockReset());

  it("persists an audit entry with stringified id and truncated fields", async () => {
    mockAuditCreate.mockResolvedValue({});
    await recordAuditLog({
      admin: { userId: "u1", email: "a@b.c" },
      action: "CREATE",
      resourceType: "Event",
      resourceId: 123,
      resourceTitle: "t".repeat(500),
      details: "d".repeat(900),
    });
    const arg = mockAuditCreate.mock.calls[0][0];
    expect(arg.resourceId).toBe("123");
    expect(arg.adminId).toBe("u1");
    expect(arg.resourceTitle).toHaveLength(200);
    expect(arg.details).toHaveLength(500);
  });

  it("does nothing when there is no admin user id", async () => {
    await recordAuditLog({ admin: {}, action: "DELETE", resourceType: "Event", resourceId: "1" });
    expect(mockAuditCreate).not.toHaveBeenCalled();
  });

  it("swallows database errors so the main request never fails because of auditing", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    mockAuditCreate.mockRejectedValue(new Error("db down"));
    await expect(
      recordAuditLog({ admin: { userId: "u1" }, action: "UPDATE", resourceType: "Event", resourceId: "1" })
    ).resolves.toBeUndefined();
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("OpenAPI spec & /api/docs", () => {
  it("is a valid OpenAPI 3 document with bearer auth", () => {
    expect(openApiSpec.openapi).toMatch(/^3\./);
    expect(openApiSpec.info.title).toMatch(/Al-Qalam/);
    expect(openApiSpec.components.securitySchemes.bearerAuth).toMatchObject({
      type: "http",
      scheme: "bearer",
    });
  });

  it("documents the key public and admin endpoints", () => {
    expect(Object.keys(openApiSpec.paths)).toEqual(
      expect.arrayContaining([
        "/api/auth/login",
        "/api/auth/me",
        "/api/public/events",
        "/api/public/contact",
        "/api/admin/events",
        "/api/admin/events/{id}",
      ])
    );
  });

  it("marks every admin operation as requiring the bearer token", () => {
    for (const [path, ops] of Object.entries(openApiSpec.paths)) {
      if (!path.startsWith("/api/admin/")) continue;
      for (const [method, op] of Object.entries(ops)) {
        expect({ path, method, security: op.security }).toEqual({
          path,
          method,
          security: [{ bearerAuth: [] }],
        });
      }
    }
  });

  it("GET /api/docs serves the spec as JSON", async () => {
    const res = await docsGet();
    expect(res.status).toBe(200);
    expect((await res.json()).openapi).toBe(openApiSpec.openapi);
  });
});
