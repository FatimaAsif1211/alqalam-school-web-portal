/** @jest-environment node */

import http from "http";
import request from "supertest";
import { connectTestDb, disconnectTestDb, getTestMongoUri } from "../helpers/testDb.js";

let hashPassword;
let loginPost;
let meGet;
let adminEventsGet;
let adminEventsPost;
let adminEventPut;
let adminEventDelete;
let adminEventPublish;
let publicEventsGet;
let publicContactPost;

/**
 * Lightweight Node HTTP server dispatching Next.js App Router route handlers for Supertest.
 */
function createRouteServer() {
  return http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const rawBody = Buffer.concat(chunks).toString("utf8");
    const fullUrl = `http://127.0.0.1${req.url}`;

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(",") : v);
    }

    const webReq = new Request(fullUrl, {
      method: req.method,
      headers,
      body: req.method === "GET" || req.method === "HEAD" ? undefined : rawBody,
    });

    const pathname = new URL(fullUrl).pathname;
    let response;

    if (pathname === "/api/auth/login" && req.method === "POST") {
      response = await loginPost(webReq);
    } else if (pathname === "/api/auth/me" && req.method === "GET") {
      response = await meGet(webReq);
    } else if (pathname === "/api/admin/events" && req.method === "GET") {
      response = await adminEventsGet(webReq);
    } else if (pathname === "/api/admin/events" && req.method === "POST") {
      response = await adminEventsPost(webReq);
    } else if (pathname.match(/^\/api\/admin\/events\/[^/]+\/publish$/) && req.method === "PATCH") {
      const id = pathname.split("/")[4];
      response = await adminEventPublish(webReq, { params: Promise.resolve({ id }) });
    } else if (pathname.match(/^\/api\/admin\/events\/[^/]+$/) && req.method === "PUT") {
      const id = pathname.split("/")[4];
      response = await adminEventPut(webReq, { params: Promise.resolve({ id }) });
    } else if (pathname.match(/^\/api\/admin\/events\/[^/]+$/) && req.method === "DELETE") {
      const id = pathname.split("/")[4];
      response = await adminEventDelete(webReq, { params: Promise.resolve({ id }) });
    } else if (pathname === "/api/public/events" && req.method === "GET") {
      response = await publicEventsGet(webReq);
    } else if (pathname === "/api/public/contact" && req.method === "POST") {
      response = await publicContactPost(webReq);
    } else {
      response = new Response(JSON.stringify({ success: false, message: "Not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    const text = await response.text();
    res.end(text);
  });
}

describe("Next.js API & MongoDB Integration Tests (Isolated Test DB)", () => {
  let server;
  let db;
  let activeAdminId;
  let setupAdminId;
  const activeEmail = `it_active_${Date.now()}@alqalam.test`;
  const setupEmail = `it_setup_${Date.now()}@alqalam.test`;
  const password = "IntegrationTestPass123!";
  let authToken = "";
  let createdEventId = "";
  let createdContactId = "";

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || "integration_jwt_secret_minimum_32_characters";
    process.env.MONGODB_URI = getTestMongoUri();

    ({ hashPassword } = await import("@/lib/auth"));
    ({ POST: loginPost } = await import("@/app/api/auth/login/route"));
    ({ GET: meGet } = await import("@/app/api/auth/me/route"));
    ({ GET: adminEventsGet, POST: adminEventsPost } = await import("@/app/api/admin/events/route"));
    ({ PUT: adminEventPut, DELETE: adminEventDelete } = await import("@/app/api/admin/events/[id]/route"));
    ({ PATCH: adminEventPublish } = await import("@/app/api/admin/events/[id]/publish/route"));
    ({ GET: publicEventsGet } = await import("@/app/api/public/events/route"));
    ({ POST: publicContactPost } = await import("@/app/api/public/contact/route"));

    db = await connectTestDb();

    const passwordHash = await hashPassword(password);
    const activeRes = await db.collection("users").insertOne({
      name: "Integration Admin",
      email: activeEmail,
      passwordHash,
      role: "admin",
      mustChangePassword: false,
      tokenVersion: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    activeAdminId = activeRes.insertedId;

    const setupRes = await db.collection("users").insertOne({
      name: "Pending Setup Admin",
      email: setupEmail,
      passwordHash,
      role: "admin",
      mustChangePassword: true,
      tokenVersion: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    setupAdminId = setupRes.insertedId;

    server = createRouteServer();
  }, 30_000);

  afterAll(async () => {
    if (db) {
      await db.collection("users").deleteMany({ _id: { $in: [activeAdminId, setupAdminId] } });
      await db.collection("events").deleteMany({ title: /Integration Test Event/i });
      await db.collection("contactmessages").deleteMany({ email: /@integration\.test$/i });
      await db.collection("auditlogs").deleteMany({ adminId: activeAdminId });
    }
    await disconnectTestDb();
    if (server?.listening) {
      await new Promise((resolve) => server.close(resolve));
    }
  }, 25_000);

  it("rejects unauthorized requests to protected admin routes (401)", async () => {
    const res = await request(server).get("/api/admin/events");
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("rejects invalid login credentials (401) and authenticates active admin (200)", async () => {
    const bad = await request(server)
      .post("/api/auth/login")
      .send({ email: activeEmail, password: "WrongPassword999!" });
    expect(bad.status).toBe(401);

    const ok = await request(server)
      .post("/api/auth/login")
      .send({ email: activeEmail, password });
    expect(ok.status).toBe(200);
    expect(ok.body.success).toBe(true);
    expect(ok.body.data.token).toBeTruthy();
    authToken = ok.body.data.token;

    const me = await request(server)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${authToken}`);
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe(activeEmail);
    expect(me.body.data.passwordHash).toBeUndefined();
  });

  it("executes Events CRUD + draft/publish isolation in MongoDB", async () => {
    const invalidEvent = await request(server)
      .post("/api/admin/events")
      .set("Authorization", `Bearer ${authToken}`)
      .send({ title: "" });
    expect(invalidEvent.status).toBe(422);

    const createRes = await request(server)
      .post("/api/admin/events")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        title: "Integration Test Event",
        date: "2026-12-28",
        location: "Main Auditorium",
        description: "Created by Supertest integration suite.",
        status: "draft",
      });
    expect(createRes.status).toBe(201);
    createdEventId = createRes.body.data._id;

    // Draft event must NOT appear on public API
    const pubBefore = await request(server).get("/api/public/events");
    expect(pubBefore.status).toBe(200);
    expect(pubBefore.body.data.some((e) => e._id === createdEventId)).toBe(false);

    // Publish event and verify public visibility
    const pubAction = await request(server)
      .patch(`/api/admin/events/${createdEventId}/publish`)
      .set("Authorization", `Bearer ${authToken}`);
    expect(pubAction.status).toBe(200);
    expect(pubAction.body.data.status).toBe("published");

    const pubAfter = await request(server).get("/api/public/events");
    expect(pubAfter.body.data.some((e) => e._id === createdEventId)).toBe(true);

    // Update event
    const putRes = await request(server)
      .put(`/api/admin/events/${createdEventId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({ location: "Updated Campus Hall" });
    expect(putRes.status).toBe(200);
    expect(putRes.body.data.location).toBe("Updated Campus Hall");

    // Delete event and verify audit log recorded
    const delRes = await request(server)
      .delete(`/api/admin/events/${createdEventId}`)
      .set("Authorization", `Bearer ${authToken}`);
    expect(delRes.status).toBe(200);

    const auditCount = await db.collection("auditlogs").countDocuments({ adminId: activeAdminId });
    expect(auditCount).toBeGreaterThanOrEqual(3);
  }, 25_000);

  it("validates and persists public contact inquiries in MongoDB", async () => {
    const bad = await request(server)
      .post("/api/public/contact")
      .send({ name: "A", email: "bad", message: "hi" });
    expect(bad.status).toBe(422);

    const ok = await request(server)
      .post("/api/public/contact")
      .send({
        name: "Integration Parent",
        email: "parent@integration.test",
        phone: "0300-1234567",
        subject: "General Inquiry",
        message: "Testing MongoDB contact persistence.",
      });
    expect(ok.status).toBe(201);
    createdContactId = ok.body.data.id;
    expect(createdContactId).toBeTruthy();
  });
});
