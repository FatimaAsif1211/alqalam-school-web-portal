import assert from "node:assert/strict";
import crypto from "node:crypto";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3099";

async function req(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, json, text };
}

function sha256(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function main() {
  const uri = process.env.MONGODB_URI;
  const jwtSecret = process.env.JWT_SECRET;
  assert.ok(uri, "MONGODB_URI is required");
  assert.ok(jwtSecret, "JWT_SECRET is required");

  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  const ts = Date.now();
  const legacyAdminEmail = `legacy_compat_${ts}@alqalam.edu`;
  const legacyPass = `LegacyCompat!_${ts}`;

  const newAdminEmail = `setup_admin_${ts}@alqalam.edu`;
  const tempPass = `TempUnique!_${ts}_${crypto.randomBytes(4).toString("hex")}`;
  const permPass = `PermanentPass!_${ts}_A`;
  const resetPass = `ResetPass!_${ts}_B`;
  const changedPass = `ChangedPass!_${ts}_C`;

  const nonAdminEmail = `non_admin_${ts}@alqalam.edu`;
  const nonAdminPass = `NonAdminPass!_${ts}`;

  const legacyHash = await bcrypt.hash(legacyPass, 12);
  const tempHash = await bcrypt.hash(tempPass, 12);
  const nonAdminHash = await bcrypt.hash(nonAdminPass, 12);

  // 1. Insert backward-compatible legacy admin (no mustChangePassword or tokenVersion fields)
  const legacyIns = await db.collection("users").insertOne({
    name: "Legacy Compat Admin",
    email: legacyAdminEmail,
    passwordHash: legacyHash,
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // 2. Insert manually created new admin with unique temporary password & mustChangePassword: true
  const newAdminIns = await db.collection("users").insertOne({
    name: "New Manual Admin",
    email: newAdminEmail,
    passwordHash: tempHash,
    role: "admin",
    mustChangePassword: true,
    tokenVersion: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // 3. Insert non-admin record to verify non-admin cannot use admin recovery
  const nonAdminIns = await db.collection("users").insertOne({
    name: "Non Admin User",
    email: nonAdminEmail,
    passwordHash: nonAdminHash,
    role: "staff",
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const userIds = [legacyIns.insertedId, newAdminIns.insertedId, nonAdminIns.insertedId];
  let passed = 0;

  function pass(msg) {
    passed += 1;
    console.log(`PASS: ${msg}`);
  }

  try {
    // Check UI pages load (HTTP 200) and no registration page exists (404)
    for (const p of ["/admin/login", "/admin/forgot-password", "/admin/verify-password", "/admin/change-password"]) {
      const r = await req(p);
      assert.equal(r.status, 200, `Expected 200 for ${p}, got ${r.status}`);
    }
    const regPage = await req("/admin/register");
    assert.equal(regPage.status, 404, "Admin registration page must not exist");
    pass("Admin password pages render (200) and /admin/register does not exist (404)");

    // Test #1: Existing admin without mustChangePassword field can log in normally
    const legacyLogin = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: legacyAdminEmail, password: legacyPass }),
    });
    assert.equal(legacyLogin.status, 200);
    assert.ok(legacyLogin.json?.data?.token, "Legacy admin should receive JWT");
    const legacyDash = await req("/api/admin/dashboard", {
      headers: { Authorization: `Bearer ${legacyLogin.json.data.token}` },
    });
    assert.equal(legacyDash.status, 200);
    pass("Existing admin backward-compatibility login & dashboard access verified");

    // Test #4 & #19: New admin with mustChangePassword: true CANNOT get JWT or access dashboard
    const tempLogin = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newAdminEmail, password: tempPass }),
    });
    // Because GMAIL_USER/GMAIL_APP_PASSWORD are not set in .env.local, login with mustChangePassword: true
    // cleanly rejects with 503 EmailConfigError rather than issuing a dashboard JWT!
    assert.equal(tempLogin.json?.data?.token, undefined, "Temporary password login must NEVER issue a JWT");
    assert.ok(
      tempLogin.status === 503 || (tempLogin.status === 200 && tempLogin.json?.data?.requiresPasswordSetup === true),
      `Unexpected status for temp login: ${tempLogin.status}`
    );

    // Even if a JWT were signed for a mustChangePassword: true account, backend guards must reject (403)
    const forgedSetupJwt = jwt.sign(
      { userId: newAdminIns.insertedId.toString(), email: newAdminEmail, role: "admin", tokenVersion: 0 },
      jwtSecret,
      { expiresIn: "2h" }
    );
    const blockedDash = await req("/api/admin/dashboard", {
      headers: { Authorization: `Bearer ${forgedSetupJwt}` },
    });
    assert.equal(blockedDash.status, 403);
    const blockedMe = await req("/api/auth/me", {
      headers: { Authorization: `Bearer ${forgedSetupJwt}` },
    });
    assert.equal(blockedMe.status, 403);
    const blockedChg = await req("/api/auth/change-password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${forgedSetupJwt}` },
      body: JSON.stringify({ currentPassword: tempPass, newPassword: permPass, confirmPassword: permPass }),
    });
    assert.equal(blockedChg.status, 403);
    pass("Account with mustChangePassword=true blocked from dashboard, /me, and change-password (403, no JWT issued)");

    // Test #5 (Email template & Nodemailer transport generation without leaking secrets)
    const { sendAdminVerificationEmail } = await import("../src/lib/email.js");
    const mockTransporter = nodemailer.createTransport({ streamTransport: true, newline: "unix", buffer: true });
    const rawMailToken = crypto.randomBytes(32).toString("hex");
    const mailInfo = await sendAdminVerificationEmail(
      {
        to: newAdminEmail,
        name: "New Manual Admin",
        purpose: "initial_setup",
        token: rawMailToken,
        expiresMinutes: 15,
      },
      { transporterOverride: mockTransporter }
    );
    const rawMime = mailInfo.message.toString("utf8");
    const decodedMime = rawMime.replace(/=\r?\n/g, "").replace(/=3D/gi, "=");
    assert.ok(decodedMime.includes(`/admin/verify-password?token=${rawMailToken}&purpose=initial_setup`));
    assert.ok(decodedMime.includes("15 minutes"));
    assert.ok(!decodedMime.includes(tempPass), "Email must never contain temporary password");
    pass("Nodemailer email composition verified (link + purpose, zero secret exposure)");

    // Test #6, #7, #8, #9, #10, #11, #12: Verification token validation, expiry, reuse, initial setup
    const invalidTokenCheck = await req(`/api/auth/verify-reset-token?token=${"a".repeat(64)}&purpose=initial_setup`);
    assert.equal(invalidTokenCheck.status, 400);
    pass("Invalid verification token rejected (400)");

    const expiredRaw = crypto.randomBytes(32).toString("hex");
    await db.collection("verificationtokens").insertOne({
      userId: newAdminIns.insertedId,
      email: newAdminEmail,
      purpose: "initial_setup",
      tokenHash: sha256(expiredRaw),
      expiresAt: new Date(Date.now() - 60 * 1000),
      usedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const expiredCheck = await req(`/api/auth/verify-reset-token?token=${expiredRaw}&purpose=initial_setup`);
    assert.equal(expiredCheck.status, 400);
    pass("Expired verification token rejected (400)");

    // Insert valid hashed token (raw token never stored in DB)
    const setupRaw = crypto.randomBytes(32).toString("hex");
    const setupHash = sha256(setupRaw);
    await db.collection("verificationtokens").insertOne({
      userId: newAdminIns.insertedId,
      email: newAdminEmail,
      purpose: "initial_setup",
      tokenHash: setupHash,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      usedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const storedTokenDoc = await db.collection("verificationtokens").findOne({ tokenHash: setupHash });
    assert.equal(storedTokenDoc.token, undefined, "Raw token must never be stored in MongoDB");

    const validCheck = await req(`/api/auth/verify-reset-token?token=${setupRaw}&purpose=initial_setup`);
    assert.equal(validCheck.status, 200);
    assert.equal(validCheck.json.data.valid, true);
    pass("Valid verification token accepted (200) and only SHA-256 hash stored in DB");

    // Reject reusing temporary password during initial setup
    const sameTempRes = await req("/api/auth/complete-password-setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: setupRaw,
        purpose: "initial_setup",
        newPassword: tempPass,
        confirmPassword: tempPass,
      }),
    });
    assert.equal(sameTempRes.status, 400);
    pass("Initial setup rejects reusing temporary password (400)");

    // Reject mismatched confirmation
    const mismatchSetup = await req("/api/auth/complete-password-setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: setupRaw,
        purpose: "initial_setup",
        newPassword: permPass,
        confirmPassword: permPass + "_diff",
      }),
    });
    assert.equal(mismatchSetup.status, 422);
    pass("Initial setup rejects password confirmation mismatch (422)");

    // Complete initial password setup
    const setupDone = await req("/api/auth/complete-password-setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: setupRaw,
        purpose: "initial_setup",
        newPassword: permPass,
        confirmPassword: permPass,
      }),
    });
    assert.equal(setupDone.status, 200);

    const updatedAdminDoc = await db.collection("users").findOne({ _id: newAdminIns.insertedId });
    assert.equal(updatedAdminDoc.mustChangePassword, false, "mustChangePassword must become false");
    assert.equal(updatedAdminDoc.tokenVersion, 1, "tokenVersion must increment");
    pass("Initial password setup completed; mustChangePassword=false & tokenVersion incremented");

    // Used token cannot be reused
    const reuseRes = await req("/api/auth/complete-password-setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: setupRaw,
        purpose: "initial_setup",
        newPassword: resetPass,
        confirmPassword: resetPass,
      }),
    });
    assert.equal(reuseRes.status, 400);
    pass("Used verification token cannot be reused (400)");

    // Old temporary password no longer works
    const oldTempFail = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newAdminEmail, password: tempPass }),
    });
    assert.equal(oldTempFail.status, 401);
    pass("Old temporary password rejected after setup (401)");

    // Login with new permanent password works and grants dashboard access
    const permLogin = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newAdminEmail, password: permPass }),
    });
    assert.equal(permLogin.status, 200);
    let activeToken = permLogin.json.data.token;
    assert.ok(activeToken);
    const activeDash = await req("/api/admin/dashboard", {
      headers: { Authorization: `Bearer ${activeToken}` },
    });
    assert.equal(activeDash.status, 200);
    pass("Admin logs in with newly set permanent password & accesses dashboard (200)");

    // Test #13 & #14: Forgot Password endpoint & non-admin isolation
    // (When Gmail SMTP isn't configured, forgot-password cleanly returns 503 without leaking account info;
    //  also test forgot-password token consumption + prior JWT invalidation)
    const forgotUnconfigured = await req("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newAdminEmail }),
    });
    assert.ok(
      forgotUnconfigured.status === 503 || forgotUnconfigured.status === 200,
      `Unexpected forgot-password status: ${forgotUnconfigured.status}`
    );

    // Verify non-admin cannot pass verification token inspection or reset even if token existed
    const nonAdminTokenRaw = crypto.randomBytes(32).toString("hex");
    await db.collection("verificationtokens").insertOne({
      userId: nonAdminIns.insertedId,
      email: nonAdminEmail,
      purpose: "password_reset",
      tokenHash: sha256(nonAdminTokenRaw),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      usedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const nonAdminVerify = await req(`/api/auth/verify-reset-token?token=${nonAdminTokenRaw}&purpose=password_reset`);
    assert.equal(nonAdminVerify.status, 400);
    const nonAdminReset = await req("/api/auth/complete-password-setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: nonAdminTokenRaw,
        purpose: "password_reset",
        newPassword: resetPass,
        confirmPassword: resetPass,
      }),
    });
    assert.equal(nonAdminReset.status, 403);
    pass("Non-admin accounts blocked from admin password recovery (400/403)");

    // Test password_reset flow invalidates existing active JWT
    const resetRaw = crypto.randomBytes(32).toString("hex");
    await db.collection("verificationtokens").insertOne({
      userId: newAdminIns.insertedId,
      email: newAdminEmail,
      purpose: "password_reset",
      tokenHash: sha256(resetRaw),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      usedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const resetRes = await req("/api/auth/complete-password-setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: resetRaw,
        purpose: "password_reset",
        newPassword: resetPass,
        confirmPassword: resetPass,
      }),
    });
    assert.equal(resetRes.status, 200);

    // Prior JWT from before password reset must now fail (tokenVersion mismatch!)
    const staleAfterReset = await req("/api/admin/dashboard", {
      headers: { Authorization: `Bearer ${activeToken}` },
    });
    assert.equal(staleAfterReset.status, 401);
    pass("Password reset invalidates pre-existing admin JWT sessions (401)");

    // Login with resetPass
    const resetLogin = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newAdminEmail, password: resetPass }),
    });
    assert.equal(resetLogin.status, 200);
    activeToken = resetLogin.json.data.token;

    // Test #15, #16, #17: Authenticated Change Password
    const wrongCur = await req("/api/auth/change-password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${activeToken}` },
      body: JSON.stringify({
        currentPassword: "WrongCurrentPassword123",
        newPassword: changedPass,
        confirmPassword: changedPass,
      }),
    });
    assert.equal(wrongCur.status, 400);

    const mismatchChg = await req("/api/auth/change-password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${activeToken}` },
      body: JSON.stringify({
        currentPassword: resetPass,
        newPassword: changedPass,
        confirmPassword: changedPass + "_mismatch",
      }),
    });
    assert.equal(mismatchChg.status, 422);

    const validChg = await req("/api/auth/change-password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${activeToken}` },
      body: JSON.stringify({
        currentPassword: resetPass,
        newPassword: changedPass,
        confirmPassword: changedPass,
      }),
    });
    assert.equal(validChg.status, 200);

    // Old JWT must be rejected immediately after password change
    const staleAfterChg = await req("/api/auth/me", {
      headers: { Authorization: `Bearer ${activeToken}` },
    });
    assert.equal(staleAfterChg.status, 401);

    // New password works for login
    const finalLogin = await req("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newAdminEmail, password: changedPass }),
    });
    assert.equal(finalLogin.status, 200);
    pass("Change password validation, session invalidation, and re-login verified");

    // Test #18: Rate limiting on forgot-password (exceeding 5 requests per IP -> 429)
    let hit429 = false;
    for (let i = 0; i < 6; i++) {
      const rl = await req("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: `rate_${i}_${ts}@example.com` }),
      });
      if (rl.status === 429) {
        hit429 = true;
        break;
      }
    }
    assert.equal(hit429, true, "Rate limiter must trigger 429 on repeated forgot-password calls");
    pass("Rate limiting on forgot-password verified (429)");

    // Test #20: Check no secrets or raw tokens leaked in JSON payloads
    for (const sample of [legacyLogin.text, tempLogin.text, setupDone.text, resetRes.text, validChg.text]) {
      assert.ok(!sample.includes("passwordHash"));
      assert.ok(!sample.includes(setupRaw));
      assert.ok(!sample.includes(resetRaw));
    }
    pass("No passwordHash, passwords, or raw tokens exposed in responses");

    console.log(`\nALL AUTH & PASSWORD MANAGEMENT TESTS PASSED: ${passed} checks`);
  } finally {
    await db.collection("verificationtokens").deleteMany({ userId: { $in: userIds } });
    await db.collection("auditlogs").deleteMany({ adminId: { $in: userIds } });
    await db.collection("users").deleteMany({ _id: { $in: userIds } });
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("AUTH VERIFICATION FAILED:", err);
  process.exit(1);
});
