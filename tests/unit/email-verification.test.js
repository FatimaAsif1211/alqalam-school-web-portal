/** @jest-environment node */

import bcrypt from "bcryptjs";

jest.mock("@/lib/audit", () => ({ recordAuditLog: jest.fn(async () => {}) }));
jest.mock("nodemailer", () => ({
  __esModule: true,
  default: { createTransport: jest.fn() },
}));
jest.mock("@/models", () => ({
  User: { findById: jest.fn(), findByIdAndUpdate: jest.fn() },
  VerificationToken: {
    updateMany: jest.fn(),
    create: jest.fn(),
    deleteOne: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
  },
}));

import nodemailer from "nodemailer";
import { User, VerificationToken } from "@/models";
import { recordAuditLog } from "@/lib/audit";
import {
  EmailConfigError,
  EmailDeliveryError,
  isEmailConfigured,
  getAppBaseUrl,
  sendEmail,
  sendAdminVerificationEmail,
} from "@/lib/email";
import {
  VERIFICATION_EXPIRY_MINUTES,
  generateVerificationToken,
  hashVerificationToken,
  createAndSendVerification,
  inspectVerificationToken,
  consumeVerificationTokenAndSetPassword,
} from "@/lib/verification";

const ENV_KEYS = ["GMAIL_USER", "GMAIL_APP_PASSWORD", "APP_BASE_URL"];
let savedEnv;

beforeAll(() => {
  process.env.JWT_SECRET = "email_test_jwt_secret_minimum_32_characters_long";
});
beforeEach(() => {
  jest.clearAllMocks();
  savedEnv = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  for (const k of ENV_KEYS) {
    if (savedEnv[k] === undefined) delete process.env[k];
    else process.env[k] = savedEnv[k];
  }
  jest.restoreAllMocks();
});

/* ------------------------------------------------------------------ */
describe("email configuration", () => {
  it("isEmailConfigured requires both user and app password (whitespace-insensitive)", () => {
    delete process.env.GMAIL_USER;
    delete process.env.GMAIL_APP_PASSWORD;
    expect(isEmailConfigured()).toBe(false);
    process.env.GMAIL_USER = "school@gmail.com";
    expect(isEmailConfigured()).toBe(false);
    process.env.GMAIL_APP_PASSWORD = "abcd efgh ijkl mnop";
    expect(isEmailConfigured()).toBe(true);
    process.env.GMAIL_APP_PASSWORD = "   ";
    expect(isEmailConfigured()).toBe(false);
  });

  it("getAppBaseUrl returns the origin only and defaults to localhost", () => {
    delete process.env.APP_BASE_URL;
    expect(getAppBaseUrl()).toBe("http://localhost:3000");
    process.env.APP_BASE_URL = "https://school.example.com/some/path?x=1";
    expect(getAppBaseUrl()).toBe("https://school.example.com");
  });

  it.each(["javascript:alert(1)", "ftp://example.com", "not a url"])(
    "getAppBaseUrl rejects unsafe/invalid value %p",
    (value) => {
      process.env.APP_BASE_URL = value;
      expect(() => getAppBaseUrl()).toThrow(EmailConfigError);
    }
  );

  it("error classes carry HTTP status codes", () => {
    expect(new EmailConfigError("x").statusCode).toBe(503);
    expect(new EmailDeliveryError("x").statusCode).toBe(502);
    expect(new EmailConfigError("x").name).toBe("EmailConfigError");
  });
});

/* ------------------------------------------------------------------ */
describe("sendEmail", () => {
  const message = { to: "a@b.c", subject: "S", text: "T", html: "<p>T</p>" };

  it("uses the injected transporter (test seam) without needing credentials", async () => {
    const sendMail = jest.fn(async () => ({ messageId: "1" }));
    await expect(sendEmail(message, { transporterOverride: { sendMail } })).resolves.toEqual({ messageId: "1" });
    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({ to: "a@b.c", subject: "S" }));
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("throws EmailConfigError when SMTP credentials are missing", async () => {
    delete process.env.GMAIL_USER;
    delete process.env.GMAIL_APP_PASSWORD;
    await expect(sendEmail(message)).rejects.toBeInstanceOf(EmailConfigError);
  });

  it("sends through Gmail SMTP (465/secure) with the configured account", async () => {
    process.env.GMAIL_USER = "school@gmail.com";
    process.env.GMAIL_APP_PASSWORD = "abcd efgh ijkl mnop";
    const sendMail = jest.fn(async () => ({ messageId: "ok" }));
    nodemailer.createTransport.mockReturnValue({ sendMail });

    await expect(sendEmail(message)).resolves.toEqual({ messageId: "ok" });
    expect(nodemailer.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: "school@gmail.com", pass: "abcdefghijklmnop" },
      })
    );
    expect(sendMail.mock.calls[0][0].from).toContain("school@gmail.com");
  });

  it("wraps SMTP failures in EmailDeliveryError without leaking credentials", async () => {
    process.env.GMAIL_USER = "school@gmail.com";
    process.env.GMAIL_APP_PASSWORD = "supersecretpassword";
    nodemailer.createTransport.mockReturnValue({
      sendMail: jest.fn(async () => {
        const e = new Error("535 auth failed supersecretpassword");
        e.code = "EAUTH";
        throw e;
      }),
    });
    const err = await sendEmail(message).catch((e) => e);
    expect(err).toBeInstanceOf(EmailDeliveryError);
    expect(err.message).not.toMatch(/supersecretpassword/);
    const logged = JSON.stringify(console.error.mock.calls);
    expect(logged).toMatch(/EAUTH/);
    expect(logged).not.toMatch(/supersecretpassword/);
  });
});

/* ------------------------------------------------------------------ */
describe("sendAdminVerificationEmail", () => {
  const token = "a".repeat(64);
  const transport = () => ({ sendMail: jest.fn(async () => ({ ok: true })) });

  it("builds an initial-setup link and message", async () => {
    process.env.APP_BASE_URL = "https://school.example.com";
    const t = transport();
    await sendAdminVerificationEmail(
      { to: "admin@alqalam.edu", name: "Ali", purpose: "initial_setup", token },
      { transporterOverride: t }
    );
    const mail = t.sendMail.mock.calls[0][0];
    expect(mail.to).toBe("admin@alqalam.edu");
    expect(mail.subject).toMatch(/Complete Your Administrator Account Setup/);
    expect(mail.text).toContain(
      `https://school.example.com/admin/verify-password?token=${token}&purpose=initial_setup`
    );
    expect(mail.text).toMatch(/expires in 15 minutes/);
  });

  it("falls back to password_reset for any unknown purpose", async () => {
    const t = transport();
    await sendAdminVerificationEmail(
      { to: "a@b.c", purpose: "<script>", token },
      { transporterOverride: t }
    );
    const mail = t.sendMail.mock.calls[0][0];
    expect(mail.text).toContain("purpose=password_reset");
    expect(mail.subject).toMatch(/Reset Your Administrator Password/);
  });

  it("HTML-escapes the recipient name to prevent HTML injection in the email", async () => {
    const t = transport();
    await sendAdminVerificationEmail(
      { to: "a@b.c", name: '<img src=x onerror="alert(1)">', purpose: "password_reset", token },
      { transporterOverride: t }
    );
    const { html } = t.sendMail.mock.calls[0][0];
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });

  it("URL-encodes the token and defaults the greeting to Administrator", async () => {
    const t = transport();
    await sendAdminVerificationEmail(
      { to: "a@b.c", purpose: "password_reset", token: "a b&c" },
      { transporterOverride: t }
    );
    const mail = t.sendMail.mock.calls[0][0];
    expect(mail.text).toContain("token=a%20b%26c");
    expect(mail.text).toMatch(/^Hello Administrator,/);
  });
});

/* ------------------------------------------------------------------ */
describe("verification tokens (pure helpers)", () => {
  it("generates unique 256-bit hex tokens", () => {
    const a = generateVerificationToken();
    const b = generateVerificationToken();
    expect(a).toMatch(/^[a-f0-9]{64}$/);
    expect(a).not.toBe(b);
  });

  it("hashes deterministically with SHA-256 and never stores the raw token", () => {
    const raw = "a".repeat(64);
    expect(hashVerificationToken(raw)).toBe(hashVerificationToken(raw));
    expect(hashVerificationToken(raw)).toMatch(/^[a-f0-9]{64}$/);
    expect(hashVerificationToken(raw)).not.toBe(raw);
    expect(hashVerificationToken(raw)).not.toBe(hashVerificationToken("b".repeat(64)));
  });

  it("expires after 15 minutes", () => {
    expect(VERIFICATION_EXPIRY_MINUTES).toBe(15);
  });
});

/* ------------------------------------------------------------------ */
describe("createAndSendVerification", () => {
  const user = { _id: { toString: () => "u1" }, email: "admin@alqalam.edu", name: "Ali", role: "admin" };
  const transport = () => ({ sendMail: jest.fn(async () => ({})) });

  beforeEach(() => {
    VerificationToken.updateMany.mockResolvedValue({});
    VerificationToken.create.mockResolvedValue({ _id: { toString: () => "t1" } });
    VerificationToken.deleteOne.mockReturnValue(Promise.resolve({}));
  });

  it("refuses to create tokens for non-admin or missing users", async () => {
    await expect(createAndSendVerification({ user: null, purpose: "initial_setup" })).rejects.toThrow(/restricted/);
    await expect(
      createAndSendVerification({ user: { ...user, role: "teacher" }, purpose: "initial_setup" })
    ).rejects.toThrow(/restricted/);
  });

  it("invalidates older tokens, stores only the hash and e-mails the raw token", async () => {
    const t = transport();
    const res = await createAndSendVerification({
      user,
      purpose: "password_reset",
      transporterOverride: t,
    });

    expect(VerificationToken.updateMany).toHaveBeenCalledWith(
      { userId: user._id, purpose: "password_reset", usedAt: null },
      { $set: { usedAt: expect.any(Date) } }
    );

    const stored = VerificationToken.create.mock.calls[0][0];
    const mailText = t.sendMail.mock.calls[0][0].text;
    const rawToken = /token=([a-f0-9]{64})/.exec(mailText)[1];
    expect(stored.tokenHash).toBe(hashVerificationToken(rawToken));
    expect(JSON.stringify(stored)).not.toContain(rawToken);
    expect(stored.usedAt).toBeNull();

    const minutes = (stored.expiresAt.getTime() - Date.now()) / 60000;
    expect(minutes).toBeGreaterThan(14);
    expect(minutes).toBeLessThanOrEqual(15);
    expect(res).toEqual({ tokenId: "t1", expiresAt: stored.expiresAt });
  });

  it("rolls the token back if sending the e-mail fails", async () => {
    const failing = { sendMail: jest.fn(async () => Promise.reject(new Error("smtp"))) };
    const err = await createAndSendVerification({
      user,
      purpose: "initial_setup",
      transporterOverride: failing,
    }).catch((e) => e);
    expect(err.message).toBe("smtp");
    expect(VerificationToken.deleteOne).toHaveBeenCalledWith({ _id: expect.anything() });
  });
});

/* ------------------------------------------------------------------ */
describe("inspectVerificationToken", () => {
  const raw = "c".repeat(64);
  const record = (extra = {}) => ({
    userId: "u1",
    purpose: "password_reset",
    expiresAt: new Date(Date.now() + 60_000),
    ...extra,
  });
  const userQuery = (user) => ({ select: jest.fn(async () => user) });

  it.each([undefined, null, 123, "", "short", "g".repeat(64), "a".repeat(63)])(
    "rejects malformed token %p without touching the database",
    async (bad) => {
      await expect(inspectVerificationToken(bad)).resolves.toEqual({ valid: false, reason: "invalid_format" });
      expect(VerificationToken.findOne).not.toHaveBeenCalled();
    }
  );

  it("looks up by hash, unused and unexpired, optionally by purpose", async () => {
    VerificationToken.findOne.mockResolvedValue(null);
    const res = await inspectVerificationToken(`  ${raw}  `, "initial_setup");
    expect(res).toEqual({ valid: false, reason: "invalid_or_expired" });
    const q = VerificationToken.findOne.mock.calls[0][0];
    expect(q.tokenHash).toBe(hashVerificationToken(raw));
    expect(q.usedAt).toBeNull();
    expect(q.expiresAt.$gt).toBeInstanceOf(Date);
    expect(q.purpose).toBe("initial_setup");
  });

  it("rejects tokens whose user is gone or not an admin", async () => {
    VerificationToken.findOne.mockResolvedValue(record());
    User.findById.mockReturnValueOnce(userQuery(null));
    expect(await inspectVerificationToken(raw)).toEqual({ valid: false, reason: "not_admin" });
    User.findById.mockReturnValueOnce(userQuery({ role: "teacher" }));
    expect(await inspectVerificationToken(raw)).toEqual({ valid: false, reason: "not_admin" });
  });

  it("rejects an initial_setup token after setup was already completed", async () => {
    VerificationToken.findOne.mockResolvedValue(record({ purpose: "initial_setup" }));
    User.findById.mockReturnValue(userQuery({ role: "admin", mustChangePassword: false }));
    expect(await inspectVerificationToken(raw)).toEqual({ valid: false, reason: "already_completed" });
  });

  it("accepts a valid token without consuming it", async () => {
    const rec = record({ purpose: "initial_setup" });
    VerificationToken.findOne.mockResolvedValue(rec);
    User.findById.mockReturnValue(userQuery({ role: "admin", mustChangePassword: true }));
    expect(await inspectVerificationToken(raw)).toEqual({
      valid: true,
      purpose: "initial_setup",
      expiresAt: rec.expiresAt,
    });
    expect(VerificationToken.findOneAndUpdate).not.toHaveBeenCalled();
  });
});

/* ------------------------------------------------------------------ */
describe("consumeVerificationTokenAndSetPassword", () => {
  const raw = "d".repeat(64);
  const NEW_PASSWORD = "BrandNewSecurePass123!";
  const tokenDoc = (extra = {}) => ({ _id: "t1", userId: "u1", purpose: "password_reset", ...extra });
  const adminUser = (extra = {}) => ({
    _id: { toString: () => "u1" },
    email: "admin@alqalam.edu",
    role: "admin",
    mustChangePassword: false,
    passwordHash: bcrypt.hashSync("TempPassword123!", 4),
    ...extra,
  });
  const call = (extra = {}) =>
    consumeVerificationTokenAndSetPassword({ rawToken: raw, newPassword: NEW_PASSWORD, ...extra });

  beforeEach(() => {
    VerificationToken.updateMany.mockResolvedValue({});
  });

  it("rejects malformed tokens with 400", async () => {
    expect(await call({ rawToken: "nope" })).toMatchObject({ ok: false, status: 400 });
    expect(VerificationToken.findOne).not.toHaveBeenCalled();
  });

  it("rejects unknown, used or expired tokens with 400", async () => {
    VerificationToken.findOne.mockResolvedValue(null);
    expect(await call()).toMatchObject({ ok: false, status: 400, message: /Invalid or expired/ });
  });

  it("returns 403 when the owner is missing or not an admin", async () => {
    VerificationToken.findOne.mockResolvedValue(tokenDoc());
    User.findById.mockResolvedValueOnce(null);
    expect(await call()).toMatchObject({ ok: false, status: 403 });
    User.findById.mockResolvedValueOnce(adminUser({ role: "teacher" }));
    expect(await call()).toMatchObject({ ok: false, status: 403 });
  });

  it("blocks initial setup when it was already completed", async () => {
    VerificationToken.findOne.mockResolvedValue(tokenDoc({ purpose: "initial_setup" }));
    User.findById.mockResolvedValue(adminUser({ mustChangePassword: false }));
    expect(await call()).toMatchObject({ ok: false, status: 400, message: /already been completed/ });
  });

  it("forbids reusing the temporary password as the new password", async () => {
    VerificationToken.findOne.mockResolvedValue(tokenDoc({ purpose: "initial_setup" }));
    User.findById.mockResolvedValue(adminUser({ mustChangePassword: true }));
    expect(await call({ newPassword: "TempPassword123!" })).toMatchObject({
      ok: false,
      status: 400,
      message: /different from your temporary password/,
    });
    expect(VerificationToken.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("detects a lost race (token consumed by a concurrent request)", async () => {
    VerificationToken.findOne.mockResolvedValue(tokenDoc());
    User.findById.mockResolvedValue(adminUser());
    VerificationToken.findOneAndUpdate.mockResolvedValue(null);
    expect(await call()).toMatchObject({ ok: false, status: 400, message: /already been used or expired/ });
    expect(User.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it("sets a bcrypt-hashed password, bumps tokenVersion, burns other tokens and audits (initial setup)", async () => {
    VerificationToken.findOne.mockResolvedValue(tokenDoc({ purpose: "initial_setup" }));
    User.findById.mockResolvedValue(adminUser({ mustChangePassword: true }));
    VerificationToken.findOneAndUpdate.mockResolvedValue({ purpose: "initial_setup" });
    User.findByIdAndUpdate.mockImplementation(async () => ({
      _id: { toString: () => "u1" },
      email: "admin@alqalam.edu",
    }));

    const result = await call();
    expect(result).toEqual({ ok: true, purpose: "initial_setup", email: "admin@alqalam.edu" });

    const [, update] = User.findByIdAndUpdate.mock.calls[0];
    expect(update.$inc).toEqual({ tokenVersion: 1 });
    expect(update.$set.mustChangePassword).toBe(false);
    expect(update.$set.passwordHash).not.toBe(NEW_PASSWORD);
    expect(await bcrypt.compare(NEW_PASSWORD, update.$set.passwordHash)).toBe(true);

    expect(VerificationToken.updateMany).toHaveBeenCalledWith(
      { userId: expect.anything(), usedAt: null },
      { $set: { usedAt: expect.any(Date) } }
    );
    expect(recordAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "UPDATE",
        resourceType: "User",
        details: expect.stringMatching(/initial admin email verification/),
      })
    );
  });

  it("audits password resets with a different message", async () => {
    VerificationToken.findOne.mockResolvedValue(tokenDoc());
    User.findById.mockResolvedValue(adminUser());
    VerificationToken.findOneAndUpdate.mockResolvedValue({ purpose: "password_reset" });
    User.findByIdAndUpdate.mockResolvedValue({ _id: { toString: () => "u1" }, email: "admin@alqalam.edu" });

    expect(await call()).toMatchObject({ ok: true, purpose: "password_reset" });
    expect(recordAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({ details: expect.stringMatching(/password reset/) })
    );
  });
});
