/** @jest-environment node */

/**
 * Route-handler integration tests that run WITHOUT a database.
 *
 * Real route handlers + real validation/auth/sanitisation code run end-to-end;
 * only the persistence boundary (Mongoose models + connectToDatabase), the
 * verification e-mail sender and nothing else is mocked. This complements
 * api-mongodb.test.js (which needs a live MongoDB) and makes the whole
 * request -> validation -> auth -> response path testable anywhere (incl. CI).
 */

import bcrypt from "bcryptjs";

jest.mock("@/lib/db", () => ({ connectToDatabase: jest.fn(async () => ({})) }));
jest.mock("@/lib/verification", () => ({ createAndSendVerification: jest.fn(async () => ({})) }));
jest.mock("@/models", () => ({
  User: { findOne: jest.fn(), findById: jest.fn() },
  EventModel: {
    find: jest.fn(),
    countDocuments: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
  ContactMessage: { create: jest.fn() },
  AuditLog: { create: jest.fn(async () => ({})) },
}));

import { User, EventModel, ContactMessage, AuditLog } from "@/models";
import { createAndSendVerification } from "@/lib/verification";
import { EmailConfigError, EmailDeliveryError } from "@/lib/email";
import { signJwtToken } from "@/lib/auth";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { GET as meGet } from "@/app/api/auth/me/route";
import { GET as publicEventsGet } from "@/app/api/public/events/route";
import { POST as publicContactPost } from "@/app/api/public/contact/route";
import { GET as adminEventsGet, POST as adminEventsPost } from "@/app/api/admin/events/route";
import {
  GET as adminEventGet,
  PUT as adminEventPut,
  DELETE as adminEventDelete,
} from "@/app/api/admin/events/[id]/route";
import { PATCH as publishPatch } from "@/app/api/admin/events/[id]/publish/route";
import { PATCH as unpublishPatch } from "@/app/api/admin/events/[id]/unpublish/route";

const ADMIN_ID = "507f1f77bcf86cd799439011";
const EVENT_ID = "507f1f77bcf86cd799439012";
const PASSWORD = "CorrectHorseBattery1!";
const PASSWORD_HASH = bcrypt.hashSync(PASSWORD, 4);

let ipCounter = 0;
const uniqueIp = () => `10.1.${Math.floor(ipCounter / 250)}.${(ipCounter++ % 250) + 1}`;

const jsonRequest = (url, method, body, headers = {}) =>
  new Request(`http://localhost${url}`, {
    method,
    headers: { "content-type": "application/json", "x-forwarded-for": uniqueIp(), ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

const getRequest = (url, headers = {}) =>
  new Request(`http://localhost${url}`, { method: "GET", headers: { "x-forwarded-for": uniqueIp(), ...headers } });

const adminToken = (extra = {}) =>
  signJwtToken({ userId: ADMIN_ID, email: "admin@alqalam.edu", role: "admin", tokenVersion: 0, ...extra });
const authHeader = (extra) => ({ authorization: `Bearer ${adminToken(extra)}` });
const ctx = (id = EVENT_ID) => ({ params: Promise.resolve({ id }) });

/** Mongoose-style chainable query that resolves to `result` when awaited. */
function chain(result) {
  const q = {};
  for (const m of ["populate", "sort", "skip", "limit", "select", "lean"]) q[m] = jest.fn(() => q);
  q.then = (resolve, reject) => Promise.resolve(result).then(resolve, reject);
  return q;
}

const activeAdminDoc = (extra = {}) => ({
  _id: { toString: () => ADMIN_ID },
  name: "Admin",
  email: "admin@alqalam.edu",
  role: "admin",
  mustChangePassword: false,
  tokenVersion: 0,
  createdAt: new Date("2026-01-01"),
  ...extra,
});

beforeAll(() => {
  process.env.JWT_SECRET = "route_test_jwt_secret_minimum_32_characters_long";
});

beforeEach(() => {
  jest.clearAllMocks();
  User.findById.mockImplementation(() => chain(activeAdminDoc()));
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

/* ------------------------------------------------------------------ */
describe("POST /api/auth/login", () => {
  const user = (extra = {}) => ({
    _id: { toString: () => ADMIN_ID },
    name: "Admin",
    email: "admin@alqalam.edu",
    role: "admin",
    passwordHash: PASSWORD_HASH,
    mustChangePassword: false,
    tokenVersion: 0,
    ...extra,
  });

  it("returns 400 for a non-JSON body", async () => {
    const res = await loginPost(jsonRequest("/api/auth/login", "POST", "not json"));
    expect(res.status).toBe(400);
  });

  it("returns 422 with field errors for an invalid email / empty password", async () => {
    const res = await loginPost(jsonRequest("/api/auth/login", "POST", { email: "nope", password: "" }));
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(["email", "password"]));
  });

  it("returns a generic 401 for an unknown user (no user enumeration)", async () => {
    User.findOne.mockResolvedValue(null);
    const res = await loginPost(jsonRequest("/api/auth/login", "POST", { email: "x@alqalam.edu", password: "abc" }));
    expect(res.status).toBe(401);
    expect((await res.json()).message).toBe("Invalid email or password");
  });

  it("returns the same generic 401 for a wrong password", async () => {
    User.findOne.mockResolvedValue(user());
    const res = await loginPost(
      jsonRequest("/api/auth/login", "POST", { email: "admin@alqalam.edu", password: "wrong-password" })
    );
    expect(res.status).toBe(401);
    expect((await res.json()).message).toBe("Invalid email or password");
  });

  it("returns 401 when the account is not an admin", async () => {
    User.findOne.mockResolvedValue(user({ role: "teacher" }));
    const res = await loginPost(
      jsonRequest("/api/auth/login", "POST", { email: "admin@alqalam.edu", password: PASSWORD })
    );
    expect(res.status).toBe(401);
  });

  it("returns 200 with a JWT, expiry and a sanitised user object on success", async () => {
    User.findOne.mockResolvedValue(user());
    const res = await loginPost(
      jsonRequest("/api/auth/login", "POST", { email: "Admin@Alqalam.edu", password: PASSWORD })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.token.split(".")).toHaveLength(3);
    expect(body.data.user).toEqual({ id: ADMIN_ID, name: "Admin", email: "admin@alqalam.edu", role: "admin" });
    expect(JSON.stringify(body)).not.toMatch(/passwordHash/);
    expect(User.findOne).toHaveBeenCalledWith({ email: "admin@alqalam.edu" });
  });

  it("sends a verification email instead of a token when a password change is required", async () => {
    User.findOne.mockResolvedValue(user({ mustChangePassword: true }));
    const res = await loginPost(
      jsonRequest("/api/auth/login", "POST", { email: "admin@alqalam.edu", password: PASSWORD })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data).toEqual({ requiresPasswordSetup: true, emailSent: true });
    expect(body.data.token).toBeUndefined();
    expect(createAndSendVerification).toHaveBeenCalledWith(
      expect.objectContaining({ purpose: "initial_setup" })
    );
  });

  it("limits verification e-mails to 3 per window (429)", async () => {
    User.findOne.mockResolvedValue(user({ mustChangePassword: true, email: "limit-mail@alqalam.edu" }));
    const headers = { "x-forwarded-for": "172.16.0.9" };
    const send = () =>
      loginPost(
        jsonRequest(
          "/api/auth/login",
          "POST",
          { email: "limit-mail@alqalam.edu", password: PASSWORD },
          headers
        )
      );
    for (let i = 0; i < 3; i++) expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(429);
  });

  it("maps e-mail configuration / delivery failures to 503 / 502", async () => {
    User.findOne.mockResolvedValue(user({ mustChangePassword: true, email: "mailfail@alqalam.edu" }));
    createAndSendVerification.mockRejectedValueOnce(new EmailConfigError("SMTP not configured"));
    let res = await loginPost(
      jsonRequest("/api/auth/login", "POST", { email: "mailfail@alqalam.edu", password: PASSWORD })
    );
    expect(res.status).toBe(503);

    createAndSendVerification.mockRejectedValueOnce(new EmailDeliveryError("SMTP down"));
    res = await loginPost(
      jsonRequest("/api/auth/login", "POST", { email: "mailfail@alqalam.edu", password: PASSWORD })
    );
    expect(res.status).toBe(502);
  });

  it("rate-limits brute force: the 6th attempt for the same IP+email is 429", async () => {
    User.findOne.mockResolvedValue(null);
    const headers = { "x-forwarded-for": "172.16.0.50" };
    const attempt = () =>
      loginPost(
        jsonRequest("/api/auth/login", "POST", { email: "brute@alqalam.edu", password: "guess" }, headers)
      );
    for (let i = 0; i < 5; i++) expect((await attempt()).status).toBe(401);
    const blocked = await attempt();
    expect(blocked.status).toBe(429);
    expect((await blocked.json()).message).toMatch(/Too many login attempts/);
  });

  it("returns a generic 500 (no internals leaked) when the database fails", async () => {
    User.findOne.mockRejectedValue(new Error("mongo exploded at host db-01"));
    const res = await loginPost(
      jsonRequest("/api/auth/login", "POST", { email: "dberr@alqalam.edu", password: "x" })
    );
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toMatch(/mongo|db-01/i);
  });
});

/* ------------------------------------------------------------------ */
describe("GET /api/auth/me", () => {
  it("returns 401 without a token", async () => {
    const res = await meGet(getRequest("/api/auth/me"));
    expect(res.status).toBe(401);
  });

  it("returns 401 for a malformed token", async () => {
    const res = await meGet(getRequest("/api/auth/me", { authorization: "Bearer not.a.jwt" }));
    expect(res.status).toBe(401);
  });

  it("returns the current admin profile without sensitive fields", async () => {
    const res = await meGet(getRequest("/api/auth/me", authHeader()));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data).toMatchObject({ id: ADMIN_ID, email: "admin@alqalam.edu", role: "admin" });
    expect(body.data.mustChangePassword).toBe(false);
    expect(body.data.passwordHash).toBeUndefined();
  });

  it("returns 403 while the initial password setup is still pending", async () => {
    User.findById.mockImplementation(() => chain(activeAdminDoc({ mustChangePassword: true })));
    const res = await meGet(getRequest("/api/auth/me", authHeader()));
    expect(res.status).toBe(403);
  });

  it("returns 401 when the session was invalidated by a password change", async () => {
    User.findById.mockImplementation(() => chain(activeAdminDoc({ tokenVersion: 5 })));
    const res = await meGet(getRequest("/api/auth/me", authHeader({ tokenVersion: 4 })));
    expect(res.status).toBe(401);
  });

  it("returns 404 when the user disappears between the auth check and the profile lookup", async () => {
    User.findById
      .mockImplementationOnce(() => chain(activeAdminDoc()))
      .mockImplementationOnce(() => chain(null));
    const res = await meGet(getRequest("/api/auth/me", authHeader()));
    expect(res.status).toBe(404);
  });

  it("returns 500 on unexpected database errors", async () => {
    User.findById.mockImplementation(() => {
      throw new Error("boom");
    });
    const res = await meGet(getRequest("/api/auth/me", authHeader()));
    expect(res.status).toBe(500);
  });
});

/* ------------------------------------------------------------------ */
describe("GET /api/public/events", () => {
  const events = [{ _id: "1", title: "Sports Day", status: "published" }];
  let findChain;

  beforeEach(() => {
    findChain = chain(events);
    EventModel.find.mockReturnValue(findChain);
    EventModel.countDocuments.mockResolvedValue(1);
  });

  it("only ever queries published events and returns pagination meta", async () => {
    const res = await publicEventsGet(getRequest("/api/public/events"));
    expect(res.status).toBe(200);
    expect(EventModel.find).toHaveBeenCalledWith({ status: "published" });
    const body = await res.json();
    expect(body.data).toEqual(events);
    expect(body.meta).toEqual({ total: 1, page: 1, limit: 20, totalPages: 1 });
  });

  it("filters upcoming events ascending", async () => {
    await publicEventsGet(getRequest("/api/public/events?type=upcoming"));
    const query = EventModel.find.mock.calls[0][0];
    expect(query.date.$gte).toBeInstanceOf(Date);
    expect(findChain.sort).toHaveBeenCalledWith({ date: 1 });
  });

  it("filters past events descending", async () => {
    await publicEventsGet(getRequest("/api/public/events?type=past"));
    const query = EventModel.find.mock.calls[0][0];
    expect(query.date.$lt).toBeInstanceOf(Date);
    expect(findChain.sort).toHaveBeenCalledWith({ date: -1 });
  });

  it("caps limit at 50, floors page at 1 and computes skip", async () => {
    await publicEventsGet(getRequest("/api/public/events?limit=9999&page=3"));
    expect(findChain.limit).toHaveBeenCalledWith(50);
    expect(findChain.skip).toHaveBeenCalledWith(100);

    EventModel.find.mockReturnValue((findChain = chain(events)));
    await publicEventsGet(getRequest("/api/public/events?limit=abc&page=-5"));
    expect(findChain.limit).toHaveBeenCalledWith(20);
    expect(findChain.skip).toHaveBeenCalledWith(0);
  });

  it("escapes regex metacharacters in the search term (ReDoS / wildcard safety)", async () => {
    await publicEventsGet(getRequest("/api/public/events?search=" + encodeURIComponent(".*(a+)+")));
    const { $or } = EventModel.find.mock.calls[0][0];
    expect($or).toHaveLength(3);
    const pattern = new RegExp($or[0].title.$regex, "i");
    expect(pattern.test("anything")).toBe(false);
    expect(pattern.test(".*(a+)+")).toBe(true);
  });

  it("ignores a blank search term", async () => {
    await publicEventsGet(getRequest("/api/public/events?search=%20%20"));
    expect(EventModel.find.mock.calls[0][0].$or).toBeUndefined();
  });

  it("reports totalPages of at least 1 for an empty result", async () => {
    EventModel.find.mockReturnValue(chain([]));
    EventModel.countDocuments.mockResolvedValue(0);
    const body = await (await publicEventsGet(getRequest("/api/public/events"))).json();
    expect(body.data).toEqual([]);
    expect(body.meta.totalPages).toBe(1);
  });

  it("returns 500 when the database query fails", async () => {
    EventModel.find.mockImplementation(() => {
      throw new Error("db down");
    });
    const res = await publicEventsGet(getRequest("/api/public/events"));
    expect(res.status).toBe(500);
  });
});

/* ------------------------------------------------------------------ */
describe("POST /api/public/contact", () => {
  const valid = {
    name: "Sana Tariq",
    email: "Sana@Example.com",
    phone: "0300-1234567",
    subject: "Admissions",
    message: "Please share the admission schedule.",
  };

  it("creates a message and returns 201 with a minimal public payload", async () => {
    ContactMessage.create.mockImplementation(async (doc) => ({
      _id: { toString: () => "m1" },
      createdAt: new Date("2026-01-01"),
      ...doc,
    }));
    const res = await publicContactPost(jsonRequest("/api/public/contact", "POST", valid));
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.data).toMatchObject({ id: "m1", email: "sana@example.com", subject: "Admissions" });
    expect(body.data.message).toBeUndefined();
    expect(ContactMessage.create).toHaveBeenCalledWith(
      expect.objectContaining({ isRead: false, email: "sana@example.com" })
    );
  });

  it("returns 400 for a non-JSON body and for a JSON array/primitive", async () => {
    expect((await publicContactPost(jsonRequest("/api/public/contact", "POST", "oops"))).status).toBe(400);
    expect((await publicContactPost(jsonRequest("/api/public/contact", "POST", "null"))).status).toBe(400);
  });

  it("returns 422 listing every invalid field", async () => {
    const res = await publicContactPost(
      jsonRequest("/api/public/contact", "POST", { name: "A", email: "bad", message: "hi" })
    );
    expect(res.status).toBe(422);
    const fields = (await res.json()).errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(["name", "email", "message"]));
    expect(ContactMessage.create).not.toHaveBeenCalled();
  });

  it("strips NoSQL operators and unknown keys before persisting", async () => {
    ContactMessage.create.mockImplementation(async (doc) => ({ _id: { toString: () => "m2" }, ...doc }));
    await publicContactPost(
      jsonRequest("/api/public/contact", "POST", { ...valid, $where: "1==1", "a.b": "x" })
    );
    const saved = ContactMessage.create.mock.calls[0][0];
    expect(saved.$where).toBeUndefined();
    expect(saved["a.b"]).toBeUndefined();
  });

  it("rate-limits an IP to 3 submissions per window (4th is 429)", async () => {
    ContactMessage.create.mockImplementation(async (doc) => ({ _id: { toString: () => "m3" }, ...doc }));
    const headers = { "x-forwarded-for": "172.16.9.9" };
    const send = () => publicContactPost(jsonRequest("/api/public/contact", "POST", valid, headers));
    for (let i = 0; i < 3; i++) expect((await send()).status).toBe(201);
    const blocked = await send();
    expect(blocked.status).toBe(429);
  });

  it("returns 500 when saving fails", async () => {
    ContactMessage.create.mockRejectedValue(new Error("write failed"));
    const res = await publicContactPost(jsonRequest("/api/public/contact", "POST", valid));
    expect(res.status).toBe(500);
  });
});

/* ------------------------------------------------------------------ */
describe("Admin events API (authorisation, validation, CRUD, audit)", () => {
  describe("authorisation", () => {
    it.each([
      ["GET list", () => adminEventsGet(getRequest("/api/admin/events"))],
      ["POST create", () => adminEventsPost(jsonRequest("/api/admin/events", "POST", { title: "x" }))],
      ["GET one", () => adminEventGet(getRequest("/api/admin/events/" + EVENT_ID), ctx())],
      ["PUT", () => adminEventPut(jsonRequest("/api/admin/events/" + EVENT_ID, "PUT", {}), ctx())],
      ["DELETE", () => adminEventDelete(jsonRequest("/api/admin/events/" + EVENT_ID, "DELETE"), ctx())],
      ["PATCH publish", () => publishPatch(jsonRequest("/x", "PATCH"), ctx())],
      ["PATCH unpublish", () => unpublishPatch(jsonRequest("/x", "PATCH"), ctx())],
    ])("%s without a token -> 401 and never touches the database", async (_n, call) => {
      const res = await call();
      expect(res.status).toBe(401);
      expect(EventModel.find).not.toHaveBeenCalled();
      expect(EventModel.create).not.toHaveBeenCalled();
      expect(EventModel.findByIdAndDelete).not.toHaveBeenCalled();
    });

    it("rejects a token whose user was deleted (401)", async () => {
      User.findById.mockImplementation(() => chain(null));
      const res = await adminEventsGet(getRequest("/api/admin/events", authHeader()));
      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/admin/events", () => {
    it("lists events and applies status + search filters", async () => {
      const q = chain([{ title: "A" }]);
      EventModel.find.mockReturnValue(q);
      EventModel.countDocuments.mockResolvedValue(41);
      const res = await adminEventsGet(
        getRequest("/api/admin/events?status=draft&search=sci&limit=10&page=2", authHeader())
      );
      expect(res.status).toBe(200);
      const query = EventModel.find.mock.calls[0][0];
      expect(query.status).toBe("draft");
      expect(query.$or).toHaveLength(3);
      expect(q.skip).toHaveBeenCalledWith(10);
      expect(q.limit).toHaveBeenCalledWith(10);
      expect((await res.json()).meta).toEqual({ total: 41, page: 2, limit: 10, totalPages: 5 });
    });

    it("ignores an unknown status filter value", async () => {
      EventModel.find.mockReturnValue(chain([]));
      EventModel.countDocuments.mockResolvedValue(0);
      await adminEventsGet(getRequest("/api/admin/events?status=%24ne", authHeader()));
      expect(EventModel.find.mock.calls[0][0].status).toBeUndefined();
    });
  });

  describe("POST /api/admin/events", () => {
    const valid = { title: "Science Fair", date: "2026-12-28", location: "Hall", status: "published" };

    it("returns 400 for an invalid body", async () => {
      const res = await adminEventsPost(jsonRequest("/api/admin/events", "POST", "bad", authHeader()));
      expect(res.status).toBe(400);
    });

    it("returns 422 for validation errors (empty title, bad cover image)", async () => {
      const res = await adminEventsPost(
        jsonRequest("/api/admin/events", "POST", { title: "", date: "2026-12-28", coverImage: "javascript:1" }, authHeader())
      );
      expect(res.status).toBe(422);
      const fields = (await res.json()).errors.map((e) => e.field);
      expect(fields).toEqual(expect.arrayContaining(["title", "coverImage"]));
    });

    it("creates a published event with publisher metadata and writes an audit log", async () => {
      EventModel.create.mockImplementation(async (doc) => ({
        _id: { toString: () => EVENT_ID },
        ...doc,
      }));
      const res = await adminEventsPost(jsonRequest("/api/admin/events", "POST", valid, authHeader()));
      expect(res.status).toBe(201);
      const saved = EventModel.create.mock.calls[0][0];
      expect(saved).toMatchObject({ createdBy: ADMIN_ID, updatedBy: ADMIN_ID, publishedBy: ADMIN_ID });
      expect(saved.publishedAt).toBeInstanceOf(Date);
      expect(AuditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({ action: "CREATE", resourceType: "Event", adminId: ADMIN_ID })
      );
    });

    it("creates a draft without publisher metadata", async () => {
      EventModel.create.mockImplementation(async (doc) => ({ _id: { toString: () => EVENT_ID }, ...doc }));
      await adminEventsPost(
        jsonRequest("/api/admin/events", "POST", { ...valid, status: "draft" }, authHeader())
      );
      const saved = EventModel.create.mock.calls[0][0];
      expect(saved.publishedBy).toBeUndefined();
      expect(saved.publishedAt).toBeUndefined();
    });

    it("does not fail the request when the audit log write fails", async () => {
      EventModel.create.mockImplementation(async (doc) => ({ _id: { toString: () => EVENT_ID }, ...doc }));
      AuditLog.create.mockRejectedValueOnce(new Error("audit down"));
      const res = await adminEventsPost(jsonRequest("/api/admin/events", "POST", valid, authHeader()));
      expect(res.status).toBe(201);
    });
  });

  describe("GET/PUT/DELETE /api/admin/events/[id]", () => {
    it("rejects malformed ids with 400 on every verb", async () => {
      const bad = ctx("not-an-id");
      expect((await adminEventGet(getRequest("/x", authHeader()), bad)).status).toBe(400);
      expect((await adminEventPut(jsonRequest("/x", "PUT", { title: "t" }, authHeader()), bad)).status).toBe(400);
      expect((await adminEventDelete(jsonRequest("/x", "DELETE", undefined, authHeader()), bad)).status).toBe(400);
      expect((await publishPatch(jsonRequest("/x", "PATCH", undefined, authHeader()), bad)).status).toBe(400);
      expect((await unpublishPatch(jsonRequest("/x", "PATCH", undefined, authHeader()), bad)).status).toBe(400);
    });

    it("GET returns 404 for a missing event and 200 for an existing one", async () => {
      EventModel.findById.mockReturnValueOnce(chain(null));
      expect((await adminEventGet(getRequest("/x", authHeader()), ctx())).status).toBe(404);
      EventModel.findById.mockReturnValueOnce(chain({ _id: EVENT_ID, title: "T" }));
      const res = await adminEventGet(getRequest("/x", authHeader()), ctx());
      expect(res.status).toBe(200);
      expect((await res.json()).data.title).toBe("T");
    });

    it("PUT validates the body (400 / 422) and returns 404 for unknown events", async () => {
      expect((await adminEventPut(jsonRequest("/x", "PUT", "bad", authHeader()), ctx())).status).toBe(400);
      expect(
        (await adminEventPut(jsonRequest("/x", "PUT", { status: "archived" }, authHeader()), ctx())).status
      ).toBe(422);
      EventModel.findByIdAndUpdate.mockResolvedValue(null);
      expect(
        (await adminEventPut(jsonRequest("/x", "PUT", { location: "Hall B" }, authHeader()), ctx())).status
      ).toBe(404);
    });

    it("PUT updates fields, stamps publish metadata when publishing and audits UPDATE", async () => {
      EventModel.findByIdAndUpdate.mockImplementation(async (_id, update) => ({
        _id: { toString: () => EVENT_ID },
        title: "T",
        status: update.$set.status,
      }));
      const res = await adminEventPut(
        jsonRequest("/x", "PUT", { status: "published", $set: { evil: 1 } }, authHeader()),
        ctx()
      );
      expect(res.status).toBe(200);
      const [id, update, opts] = EventModel.findByIdAndUpdate.mock.calls[0];
      expect(id).toBe(EVENT_ID);
      expect(update.$set).toMatchObject({ status: "published", updatedBy: ADMIN_ID, publishedBy: ADMIN_ID });
      expect(update.$set.evil).toBeUndefined();
      expect(opts).toEqual({ new: true, runValidators: true });
      expect(AuditLog.create).toHaveBeenCalledWith(expect.objectContaining({ action: "UPDATE" }));
    });

    it("DELETE returns 404 for unknown events and audits a successful deletion", async () => {
      EventModel.findByIdAndDelete.mockResolvedValueOnce(null);
      expect((await adminEventDelete(jsonRequest("/x", "DELETE", undefined, authHeader()), ctx())).status).toBe(404);

      EventModel.findByIdAndDelete.mockResolvedValueOnce({ title: "Old event" });
      const res = await adminEventDelete(jsonRequest("/x", "DELETE", undefined, authHeader()), ctx());
      expect(res.status).toBe(200);
      expect((await res.json()).data).toEqual({ id: EVENT_ID, deleted: true });
      expect(AuditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({ action: "DELETE", resourceTitle: "Old event" })
      );
    });

    it("returns 500 for unexpected database failures", async () => {
      EventModel.findByIdAndDelete.mockRejectedValue(new Error("db"));
      const res = await adminEventDelete(jsonRequest("/x", "DELETE", undefined, authHeader()), ctx());
      expect(res.status).toBe(500);
    });
  });

  describe("PATCH publish / unpublish", () => {
    it("publish sets status=published with publisher metadata and audits PUBLISH", async () => {
      EventModel.findByIdAndUpdate.mockResolvedValue({
        _id: { toString: () => EVENT_ID },
        title: "T",
        status: "published",
      });
      const res = await publishPatch(jsonRequest("/x", "PATCH", undefined, authHeader()), ctx());
      expect(res.status).toBe(200);
      const update = EventModel.findByIdAndUpdate.mock.calls[0][1];
      expect(update.$set).toMatchObject({ status: "published", publishedBy: ADMIN_ID });
      expect(AuditLog.create).toHaveBeenCalledWith(expect.objectContaining({ action: "PUBLISH" }));
    });

    it("unpublish sets status=draft and audits UNPUBLISH", async () => {
      EventModel.findByIdAndUpdate.mockResolvedValue({
        _id: { toString: () => EVENT_ID },
        title: "T",
        status: "draft",
      });
      const res = await unpublishPatch(jsonRequest("/x", "PATCH", undefined, authHeader()), ctx());
      expect(res.status).toBe(200);
      expect(EventModel.findByIdAndUpdate.mock.calls[0][1].$set.status).toBe("draft");
      expect(AuditLog.create).toHaveBeenCalledWith(expect.objectContaining({ action: "UNPUBLISH" }));
    });

    it("both return 404 when the event does not exist", async () => {
      EventModel.findByIdAndUpdate.mockResolvedValue(null);
      expect((await publishPatch(jsonRequest("/x", "PATCH", undefined, authHeader()), ctx())).status).toBe(404);
      expect((await unpublishPatch(jsonRequest("/x", "PATCH", undefined, authHeader()), ctx())).status).toBe(404);
    });
  });
});
