import crypto from "crypto";
import { User, VerificationToken } from "@/models";
import { comparePassword, hashPassword } from "@/lib/auth";
import { sendAdminVerificationEmail } from "@/lib/email";
import { recordAuditLog } from "@/lib/audit";

export const VERIFICATION_EXPIRY_MINUTES = 15;
const VERIFICATION_EXPIRY_MS = VERIFICATION_EXPIRY_MINUTES * 60 * 1000;

/**
 * Generates an unpredictable 256-bit random token (hex-encoded, 64 chars).
 * @returns {string}
 */
export function generateVerificationToken() {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Computes a SHA-256 hash of a raw verification token for safe database storage.
 * @param {string} rawToken
 * @returns {string}
 */
export function hashVerificationToken(rawToken) {
  return crypto.createHash("sha256").update(String(rawToken)).digest("hex");
}

/**
 * Creates a single-use verification token for an admin user, invalidates prior unused tokens
 * for the same user/purpose, and sends the verification email via Gmail SMTP.
 */
export async function createAndSendVerification({
  user,
  purpose,
  transporterOverride = null,
}) {
  if (!user || user.role !== "admin") {
    throw new Error("Verification is restricted to administrator accounts.");
  }

  const now = new Date();
  await VerificationToken.updateMany(
    { userId: user._id, purpose, usedAt: null },
    { $set: { usedAt: now } }
  );

  const rawToken = generateVerificationToken();
  const tokenHash = hashVerificationToken(rawToken);
  const expiresAt = new Date(Date.now() + VERIFICATION_EXPIRY_MS);

  const tokenDoc = await VerificationToken.create({
    userId: user._id,
    email: user.email,
    purpose,
    tokenHash,
    expiresAt,
    usedAt: null,
  });

  try {
    await sendAdminVerificationEmail(
      {
        to: user.email,
        name: user.name,
        purpose,
        token: rawToken,
        expiresMinutes: VERIFICATION_EXPIRY_MINUTES,
      },
      { transporterOverride }
    );
  } catch (err) {
    // Roll back token if email failed to send so no unusable token lingers
    await VerificationToken.deleteOne({ _id: tokenDoc._id }).catch(() => {});
    throw err;
  }

  return { tokenId: tokenDoc._id.toString(), expiresAt };
}

/**
 * Validates whether a raw verification token is currently valid, unused, unexpired,
 * and belongs to an existing admin user. Does NOT consume the token.
 */
export async function inspectVerificationToken(rawToken, expectedPurpose = undefined) {
  if (!rawToken || typeof rawToken !== "string" || !/^[a-f0-9]{64}$/i.test(rawToken.trim())) {
    return { valid: false, reason: "invalid_format" };
  }

  const tokenHash = hashVerificationToken(rawToken.trim());
  const query = {
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  };
  if (expectedPurpose) {
    query.purpose = expectedPurpose;
  }

  const record = await VerificationToken.findOne(query);
  if (!record) {
    return { valid: false, reason: "invalid_or_expired" };
  }

  const user = await User.findById(record.userId).select("role mustChangePassword");
  if (!user || user.role !== "admin") {
    return { valid: false, reason: "not_admin" };
  }

  if (record.purpose === "initial_setup" && !user.mustChangePassword) {
    return { valid: false, reason: "already_completed" };
  }

  return {
    valid: true,
    purpose: record.purpose,
    expiresAt: record.expiresAt,
  };
}

/**
 * Atomically consumes a single-use verification token, hashes the new password with bcrypt,
 * clears mustChangePassword, and increments tokenVersion to invalidate existing JWTs.
 */
export async function consumeVerificationTokenAndSetPassword({
  rawToken,
  expectedPurpose = undefined,
  newPassword,
}) {
  if (!rawToken || typeof rawToken !== "string" || !/^[a-f0-9]{64}$/i.test(rawToken.trim())) {
    return { ok: false, status: 400, message: "Invalid or expired verification token." };
  }

  const tokenHash = hashVerificationToken(rawToken.trim());
  const now = new Date();

  const inspectQuery = {
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: now },
  };
  if (expectedPurpose) {
    inspectQuery.purpose = expectedPurpose;
  }

  const existingToken = await VerificationToken.findOne(inspectQuery);
  if (!existingToken) {
    return { ok: false, status: 400, message: "Invalid or expired verification token." };
  }

  const user = await User.findById(existingToken.userId);
  if (!user || user.role !== "admin") {
    return { ok: false, status: 403, message: "Administrator account not found." };
  }

  if (existingToken.purpose === "initial_setup") {
    if (!user.mustChangePassword) {
      return { ok: false, status: 400, message: "Initial password setup has already been completed." };
    }
    const sameAsTemp = await comparePassword(newPassword, user.passwordHash);
    if (sameAsTemp) {
      return {
        ok: false,
        status: 400,
        message: "New password must be different from your temporary password.",
      };
    }
  }

  // Atomic single-use token consumption prevents replay / race-condition reuse
  const consumed = await VerificationToken.findOneAndUpdate(
    {
      _id: existingToken._id,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    },
    { $set: { usedAt: new Date() } },
    { new: true }
  );

  if (!consumed) {
    return {
      ok: false,
      status: 400,
      message: "Verification token has already been used or expired.",
    };
  }

  const newHash = await hashPassword(newPassword);

  const updatedUser = await User.findByIdAndUpdate(
    user._id,
    {
      $set: {
        passwordHash: newHash,
        mustChangePassword: false,
        passwordChangedAt: new Date(),
      },
      $inc: { tokenVersion: 1 },
    },
    { new: true }
  );

  // Invalidate any remaining unused verification tokens for this user
  await VerificationToken.updateMany(
    { userId: user._id, usedAt: null },
    { $set: { usedAt: new Date() } }
  );

  await recordAuditLog({
    admin: { userId: updatedUser._id.toString(), email: updatedUser.email },
    action: "UPDATE",
    resourceType: "User",
    resourceId: updatedUser._id.toString(),
    resourceTitle: updatedUser.email,
    details:
      consumed.purpose === "initial_setup"
        ? "Completed initial admin email verification and password setup"
        : "Completed admin password reset via email verification",
  });

  return {
    ok: true,
    purpose: consumed.purpose,
    email: updatedUser.email,
  };
}
