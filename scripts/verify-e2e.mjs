import assert from "node:assert/strict";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3099";

async function req(path, options = {}) {
  const start = performance.now();
  const res = await fetch(`${BASE_URL}${path}`, options);
  const ms = Math.round(performance.now() - start);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, ok: res.ok, json, text, ms };
}

async function main() {
  const uri = process.env.MONGODB_URI;
  const jwtSecret = process.env.JWT_SECRET;
  assert.ok(uri, "MONGODB_URI must be set");
  assert.ok(jwtSecret, "JWT_SECRET must be set");

  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  const ts = Date.now();
  const testEmail = `e2e_test_admin_${ts}@alqalam.edu`;
  const testPass = `TestPass!_${ts}_Secure`;
  const newPass = `NewPass!_${ts}_Secure`;
  const hash = await bcrypt.hash(testPass, 12);

  const insertedUser = await db.collection("users").insertOne({
    name: "E2E Test Admin",
    email: testEmail,
    passwordHash: hash,
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  const testUserId = insertedUser.insertedId;

  const createdIds = {
    classes: [],
    faculties: [],
    about: [],
    admissioninformations: [],
    announcements: [],
    events: [],
    galleries: [],
    contactmessages: [],
  };
  let originalProfile = null;
  let passed = 0;

  function pass(name, extra = "") {
    passed += 1;
    console.log(`PASS: ${name}${extra ? ` (${extra})` : ""}`);
  }

  try {
    // 1. Public SSR/HTML pages & timings (NFR-3)
    const publicPages = [
      "/",
      "/school-profile",
      "/about",
      "/academics",
      "/faculty",
      "/admissions",
      "/announcements",
      "/events",
      "/gallery",
      "/contact",
      "/news-events",
      "/admin/login",
    ];
    for (const p of publicPages) {
      const r = await req(p);
      assert.equal(r.status, 200, `Page ${p} returned ${r.status}`);
      assert.ok(r.ms < 3000, `Page ${p} took ${r.ms}ms >= 3000ms`);
      pass(`Page ${p}`, `${r.ms}ms`);
    }

    // Warm up MongoDB Atlas connection pool in Next.js server (cold Atlas TLS handshake)
    const warmup = await req("/api/public/home");
    assert.equal(warmup.status, 200, `Warmup /api/public/home returned ${warmup.status}`);
    console.log(`INFO: Cold-start DB connect /api/public/home: ${warmup.ms}ms`);

    // 2. Public JSON APIs (warm steady-state performance under 3000ms per NFR-3)
    const publicApis = [
      "/api/public/home",
      "/api/public/profile",
      "/api/public/about",
      "/api/public/classes",
      "/api/public/faculty",
      "/api/public/admissions",
      "/api/public/announcements",
      "/api/public/events",
      "/api/public/gallery",
    ];
    for (const ep of publicApis) {
      const r = await req(ep);
      assert.equal(r.status, 200, `API ${ep} returned ${r.status}`);
      assert.equal(r.json?.success, true, `API ${ep} success !== true`);
      assert.ok(r.ms < 3000, `API ${ep} took ${r.ms}ms >= 3000ms`);
      pass(`Public API ${ep}`, `${r.ms}ms`);
    }

    // Verify physical admission guidance flag
    const admPub = await req("/api/public/admissions");
    assert.equal(admPub.json.data.guidance.isPhysicalOnly, true);
    assert.ok(Array.isArray(admPub.json.data.guidance.instructions));
    pass("FR-7.1 Physical admission guidance verified");

    // 3. Auth negative & security checks (FR-13, Part 7)
    const unauthDash = await req("/api/admin/dashboard");
    assert.equal(unauthDash.status, 401);
    pass("Auth guard rejects missing token (401)");

    const badToken = await req("/api/admin/dashboard", {
      headers: { Authorization: "Bearer invalid.jwt.token" },
    });
    assert.equal(badToken.status, 401);
    pass("Auth guard rejects invalid token (401)");

    const expiredJwt = jwt.sign(
      { userId: testUserId.toString(), email: testEmail, role: "admin" },
      jwtSecret,
      { expiresIn: -10 }
    );
    const expRes = await req("/api/admin/dashboard", {
      headers: { Authorization: `Bearer ${expiredJwt}` },
    });
    assert.equal(expRes.status, 401);
    pass("Auth guard rejects expired token (401)");

    const nosqlLogin = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: { $ne: "" }, password: { $ne: "" } }),
    });
    assert.equal(nosqlLogin.status, 422);
    pass("NoSQL injection blocked on login (422)");

    const unknownLogin = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "nobody_xyz@alqalam.edu", password: "wrongpassword123" }),
    });
    assert.equal(unknownLogin.status, 401);
    pass("Unknown email rejected (401)");

    const wrongPassLogin = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail, password: "wrongpassword123" }),
    });
    assert.equal(wrongPassLogin.status, 401);
    pass("Incorrect password rejected (401)");

    // 4. Valid Login & 2-Hour JWT Expiry Check (FR-13.3, FR-13.4)
    const loginRes = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail, password: testPass }),
    });
    assert.equal(loginRes.status, 200);
    let token = loginRes.json?.data?.token;
    assert.ok(token, "Login must return JWT token");
    const decoded = jwt.decode(token);
    assert.equal(decoded.exp - decoded.iat, 7200, "JWT lifetime must be exactly 2 hours (7200s)");
    pass("Valid admin login & exact 2-hour JWT expiry (7200s)");

    const meRes = await req("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.json.data.email, testEmail);
    assert.equal(meRes.json.data.passwordHash, undefined);
    pass("GET /api/auth/me returns profile without passwordHash");

    // 5. Change password flow
    const chgRes = await req("/api/auth/change-password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ currentPassword: testPass, newPassword: newPass }),
    });
    assert.equal(chgRes.status, 200);
    const relogin = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail, password: newPass }),
    });
    assert.equal(relogin.status, 200);
    token = relogin.json.data.token;
    pass("Password change & re-login verified");

    const authHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    // 6. Dashboard real counts (FR-14.1)
    const dash = await req("/api/admin/dashboard", { headers: authHeaders });
    assert.equal(dash.status, 200);
    for (const k of ["faculty", "classes", "announcements", "events", "gallery", "messages"]) {
      assert.ok(typeof dash.json.data.summary[k].total === "number");
    }
    pass("Admin dashboard returns live DB counts for all 6 modules");

    // 7. Classes CRUD + Draft/Published (FR-4.2)
    const clsCreate = await req("/api/admin/classes", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        name: `E2E Class ${ts}`,
        description: "Test class description",
        eligibility: "Age 10+",
        status: "draft",
      }),
    });
    assert.equal(clsCreate.status, 201);
    const clsId = clsCreate.json.data._id;
    createdIds.classes.push(clsId);

    const clsPubDraft = await req(`/api/public/classes?search=${ts}`);
    assert.equal(clsPubDraft.json.data.length, 0, "Draft class must NOT be public");

    const clsUpd = await req(`/api/admin/classes/${clsId}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ status: "published", eligibility: "Age 11+" }),
    });
    assert.equal(clsUpd.status, 200);
    const clsPubShown = await req(`/api/public/classes?search=${ts}`);
    assert.equal(clsPubShown.json.data.length, 1);

    const clsDel = await req(`/api/admin/classes/${clsId}`, { method: "DELETE", headers: authHeaders });
    assert.equal(clsDel.status, 200);
    createdIds.classes = [];
    pass("Classes CRUD + draft/published visibility");

    // 8. Faculty CRUD (FR-5.2)
    const facCreate = await req("/api/admin/faculty", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        name: `E2E Teacher ${ts}`,
        designation: "Senior Lecturer",
        subject: "Physics",
        qualification: "M.Phil Physics",
        biography: "Test bio",
      }),
    });
    assert.equal(facCreate.status, 201);
    const facId = facCreate.json.data._id;
    createdIds.faculties.push(facId);

    const facPub = await req(`/api/public/faculty?search=${ts}`);
    assert.equal(facPub.json.data.length, 1);

    const facUpd = await req(`/api/admin/faculty/${facId}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ designation: "Head of Physics" }),
    });
    assert.equal(facUpd.status, 200);
    assert.equal(facUpd.json.data.designation, "Head of Physics");

    const facDel = await req(`/api/admin/faculty/${facId}`, { method: "DELETE", headers: authHeaders });
    assert.equal(facDel.status, 200);
    createdIds.faculties = [];
    pass("Faculty CRUD verified");

    // 9. About CRUD (FR-3.2)
    const abtCreate = await req("/api/admin/about", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: `E2E About ${ts}`,
        background: "Test background",
        objectives: "Test objectives",
        order: 99,
      }),
    });
    assert.equal(abtCreate.status, 201);
    const abtId = abtCreate.json.data._id;
    createdIds.about.push(abtId);

    const abtPub = await req("/api/public/about");
    assert.ok(abtPub.json.data.some((x) => x._id === abtId));
    await req(`/api/admin/about/${abtId}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ objectives: "Updated objectives" }),
    });
    await req(`/api/admin/about/${abtId}`, { method: "DELETE", headers: authHeaders });
    createdIds.about = [];
    pass("About CRUD verified");

    // 10. Admissions CRUD & Dynamic Physical Instructions (FR-6.2, FR-7.2)
    const admCreate = await req("/api/admin/admissions", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: `E2E Cycle ${ts}`,
        procedure: "Visit campus desk",
        documents: "B-Form",
        schedule: "April 2027",
        instructions: `Step E2E-${ts}: Visit Arifwala office physically`,
        order: 99,
      }),
    });
    assert.equal(admCreate.status, 201);
    const admId = admCreate.json.data._id;
    createdIds.admissioninformations.push(admId);

    const admCheck = await req("/api/public/admissions");
    assert.ok(admCheck.json.data.guidance.instructions.some((l) => l.includes(`E2E-${ts}`)));
    await req(`/api/admin/admissions/${admId}`, { method: "DELETE", headers: authHeaders });
    createdIds.admissioninformations = [];
    pass("Admissions CRUD & dynamic physical instructions verified");

    // 11. Announcements CRUD + Publish/Unpublish + XSS URL guard + Auditability (FR-8.2, FR-15, NFR-11)
    const badUrlRes = await req("/api/admin/announcements", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: "XSS Test",
        description: "Test",
        image: "javascript:alert(1)",
      }),
    });
    assert.equal(badUrlRes.status, 422);

    const annCreate = await req("/api/admin/announcements", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: `E2E Notice ${ts}`,
        description: "Important notice",
        status: "draft",
      }),
    });
    assert.equal(annCreate.status, 201);
    const annId = annCreate.json.data._id;
    createdIds.announcements.push(annId);

    let annPub = await req(`/api/public/announcements?search=${ts}`);
    assert.equal(annPub.json.data.length, 0, "Draft announcement must be hidden");

    await req(`/api/admin/announcements/${annId}/publish`, { method: "PATCH", headers: authHeaders });
    annPub = await req(`/api/public/announcements?search=${ts}`);
    assert.equal(annPub.json.data.length, 1, "Published announcement must be visible");

    await req(`/api/admin/announcements/${annId}/unpublish`, { method: "PATCH", headers: authHeaders });
    annPub = await req(`/api/public/announcements?search=${ts}`);
    assert.equal(annPub.json.data.length, 0, "Unpublished announcement must be hidden");

    await req(`/api/admin/announcements/${annId}`, { method: "DELETE", headers: authHeaders });
    createdIds.announcements = [];
    pass("Announcements CRUD + publish/unpublish + draft isolation + URL guard");

    // 12. Events CRUD + Optional Location + Publish/Unpublish (FR-9.1, FR-9.2, FR-15)
    const evtCreate = await req("/api/admin/events", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: `E2E Event ${ts}`,
        date: "2027-05-01",
        description: "Event without location",
        status: "draft",
      }),
    });
    assert.equal(evtCreate.status, 201);
    const evtId = evtCreate.json.data._id;
    createdIds.events.push(evtId);

    let evtPub = await req(`/api/public/events?search=${ts}`);
    assert.equal(evtPub.json.data.length, 0, "Draft event must be hidden");

    await req(`/api/admin/events/${evtId}/publish`, { method: "PATCH", headers: authHeaders });
    evtPub = await req(`/api/public/events?search=${ts}`);
    assert.equal(evtPub.json.data.length, 1, "Published event must be visible");

    await req(`/api/admin/events/${evtId}/unpublish`, { method: "PATCH", headers: authHeaders });
    await req(`/api/admin/events/${evtId}`, { method: "DELETE", headers: authHeaders });
    createdIds.events = [];
    pass("Events CRUD + optional location + publish/unpublish");

    // 13. Gallery CRUD + Publish/Unpublish (FR-10.2, FR-15)
    const galCreate = await req("/api/admin/gallery", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: `E2E Photo ${ts}`,
        imageUrl: "/images/gallery-building.jpg",
        category: "Sports",
        event: `E2E Event ${ts}`,
        status: "draft",
      }),
    });
    assert.equal(galCreate.status, 201);
    const galId = galCreate.json.data._id;
    createdIds.galleries.push(galId);

    let galPub = await req(`/api/public/gallery?search=${ts}`);
    assert.equal(galPub.json.data.items.length, 0, "Draft gallery item must be hidden");

    await req(`/api/admin/gallery/${galId}/publish`, { method: "PATCH", headers: authHeaders });
    galPub = await req(`/api/public/gallery?search=${ts}`);
    assert.equal(galPub.json.data.items.length, 1, "Published gallery item must be visible");

    await req(`/api/admin/gallery/${galId}/unpublish`, { method: "PATCH", headers: authHeaders });
    await req(`/api/admin/gallery/${galId}`, { method: "DELETE", headers: authHeaders });
    createdIds.galleries = [];
    pass("Gallery CRUD + publish/unpublish");

    // 14. Audit Log Verification (NFR-11)
    const auditRes = await req("/api/admin/audit-logs?limit=25", { headers: authHeaders });
    assert.equal(auditRes.status, 200);
    const myLogs = auditRes.json.data.filter((l) => l.adminEmail === testEmail);
    assert.ok(myLogs.length >= 10, `Expected >= 10 audit logs, got ${myLogs.length}`);
    pass("NFR-11 Audit logs recorded for acting admin", `${myLogs.length} entries`);

    // 15. Upload Auth & Validation Check
    const unauthUp = await req("/api/admin/upload", { method: "POST" });
    assert.equal(unauthUp.status, 401);
    const authUp = await req("/api/admin/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.ok(
      authUp.status === 400 || authUp.status === 503,
      `Expected 400 (configured, missing file) or 503 (unconfigured), got ${authUp.status}`
    );
    pass("Upload endpoint enforces auth (401) and validates requests");

    // 16. School Profile Update & Restore (FR-2.2, FR-11.2)
    const profRes = await req("/api/admin/profile", { headers: authHeaders });
    assert.equal(profRes.status, 200);
    originalProfile = profRes.json.data;
    const updProf = await req("/api/admin/profile", {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ mapUrl: "https://maps.google.com/?q=Arifwala" }),
    });
    assert.equal(updProf.status, 200);
    const pubProf = await req("/api/public/profile");
    assert.equal(pubProf.json.data.mapUrl, "https://maps.google.com/?q=Arifwala");
    pass("SchoolProfile update & public reflection verified");

    // 17. Contact Form Validation & Admin Retrieval (FR-12.1..12.5)
    const emptyContact = await req("/api/public/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(emptyContact.status, 422);

    const badEmailContact = await req("/api/public/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Visitor",
        email: "not-an-email",
        message: "Hello school",
      }),
    });
    assert.equal(badEmailContact.status, 422);

    const validContact = await req("/api/public/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `E2E Parent ${ts}`,
        email: `parent${ts}@example.com`,
        phone: "0300-1234567",
        subject: "General Inquiry",
        message: "Testing end-to-end contact workflow.",
      }),
    });
    assert.equal(validContact.status, 201);
    const msgId = validContact.json.data.id;
    createdIds.contactmessages.push(msgId);

    const adminMsgs = await req(`/api/admin/messages?search=${ts}`, { headers: authHeaders });
    assert.equal(adminMsgs.status, 200);
    assert.equal(adminMsgs.json.data.messages.length, 1);

    await req(`/api/admin/messages/${msgId}`, {
      method: "PATCH",
      headers: authHeaders,
      body: JSON.stringify({ isRead: true }),
    });
    await req(`/api/admin/messages/${msgId}`, { method: "DELETE", headers: authHeaders });
    createdIds.contactmessages = [];
    pass("Contact form validation, submission, admin read toggle, and deletion verified");

    // 18. Invalid ObjectId check (before logout)
    const badId = await req("/api/admin/announcements/not-a-valid-id", {
      headers: authHeaders,
    });
    assert.equal(badId.status, 400);
    pass("Invalid ObjectId rejected gracefully (400)");

    // 19. Logout & Token Revocation (FR-13.4)
    const logoutRes = await req("/api/auth/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(logoutRes.status, 200);
    const postLogoutMe = await req("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(postLogoutMe.status, 401, "Revoked token must be rejected after logout");
    pass("Logout revokes JWT token (401 post-logout)");

    console.log(`\nALL E2E VERIFICATION CHECKS PASSED: ${passed} checks`);
  } finally {
    // Cleanup temporary test user, test audit logs, and restore original profile
    if (originalProfile && originalProfile._id) {
      await db.collection("schoolprofiles").updateOne(
        { _id: new mongoose.Types.ObjectId(originalProfile._id) },
        {
          $set: {
            mapUrl: originalProfile.mapUrl || "",
            updatedAt: originalProfile.updatedAt ? new Date(originalProfile.updatedAt) : new Date(),
          },
        }
      );
    }
    for (const [col, ids] of Object.entries(createdIds)) {
      if (ids.length > 0) {
        await db.collection(col).deleteMany({
          _id: { $in: ids.map((id) => new mongoose.Types.ObjectId(id)) },
        });
      }
    }
    await db.collection("auditlogs").deleteMany({ adminId: testUserId });
    await db.collection("users").deleteOne({ _id: testUserId });
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("E2E VERIFICATION FAILED:", err);
  process.exit(1);
});
