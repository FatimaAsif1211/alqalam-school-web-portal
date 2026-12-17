import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is missing.");
  }
  return secret;
}

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "2h";
const DEFAULT_REVOKE_TTL_MS = 2 * 60 * 60 * 1000;

// In-memory blacklist for revoked JWT tokens persisted on globalThis across HMR/route reloads
const revokedTokens =
  globalThis.__aqRevokedTokens || (globalThis.__aqRevokedTokens = new Map());

/**
 * Removes expired tokens from the revocation blacklist to prevent memory leaks.
 */
function cleanupRevokedTokens() {
  const now = Date.now();
  for (const [token, expiresAt] of revokedTokens.entries()) {
    if (now > expiresAt) {
      revokedTokens.delete(token);
    }
  }
}

/**
 * Revokes a JWT token so it can no longer be used.
 * @param {string} token
 */
export function revokeToken(token) {
  if (!token || typeof token !== "string") {
    return;
  }
  try {
    const decoded = jwt.decode(token);
    const expiresAt =
      decoded && typeof decoded === "object" && decoded.exp
        ? decoded.exp * 1000
        : Date.now() + DEFAULT_REVOKE_TTL_MS;
    revokedTokens.set(token, expiresAt);
    cleanupRevokedTokens();
  } catch {
    revokedTokens.set(token, Date.now() + DEFAULT_REVOKE_TTL_MS);
  }
}

/**
 * Checks whether a token has been revoked.
 * @param {string} token
 * @returns {boolean}
 */
export function isTokenRevoked(token) {
  if (!token || typeof token !== "string") {
    return false;
  }
  const expiresAt = revokedTokens.get(token);
  if (!expiresAt) {
    return false;
  }
  if (Date.now() > expiresAt) {
    revokedTokens.delete(token);
    return false;
  }
  return true;
}

/**
 * Hashes a plaintext password using bcrypt.
 * @param {string} password
 * @returns {Promise<string>}
 */
export async function hashPassword(password) {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

/**
 * Compares plaintext password against bcrypt hash.
 * @param {string} password
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function getJwtExpiresIn() {
  return JWT_EXPIRES_IN;
}

/**
 * Signs a JWT token for administrator authentication.
 * @param {{ userId: string, email: string, role: string }} payload
 * @returns {string}
 */
export function signJwtToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: JWT_EXPIRES_IN,
  });
}

/**
 * Verifies and decodes a JWT token.
 * @param {string} token
 * @returns {{ userId: string, email: string, role: string } | null}
 */
export function verifyJwtToken(token) {
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded && decoded.role === "admin") {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Extracts Bearer token from request Authorization header.
 * @param {Request} request
 * @returns {string | null}
 */
export function extractBearerToken(request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    return null;
  }
  const parts = authHeader.trim().split(/\s+/);
  if (parts.length === 2 && parts[0].toLowerCase() === "bearer") {
    const token = parts[1].trim();
    return token.length > 0 ? token : null;
  }
  return null;
}

export class AuthError extends Error {
  /**
   * @param {string} message
   * @param {number} [statusCode=401]
   */
  constructor(message, statusCode = 401) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}

/**
 * Enforces admin authorization by verifying Bearer token.
 * @param {Request} request
 * @returns {{ userId: string, email: string, role: string }}
 */
export function requireAdminAuth(request) {
  const token = extractBearerToken(request);
  if (!token) {
    throw new AuthError("Authentication required. Please provide a valid Bearer token.", 401);
  }

  if (isTokenRevoked(token)) {
    throw new AuthError("Token has been revoked. Please log in again.", 401);
  }

  const payload = verifyJwtToken(token);
  if (!payload) {
    throw new AuthError("Invalid or expired authentication token.", 401);
  }

  if (payload.role !== "admin") {
    throw new AuthError("Access denied. Administrator privileges required.", 403);
  }

  return payload;
}

/**
 * Enforces full admin authorization against both JWT and live MongoDB User state:
 * verifies token signature & revocation, admin role, tokenVersion (session invalidation
 * after password change/reset), and ensures initial password setup has been completed.
 * @param {Request} request
 */
export async function requireActiveAdmin(request) {
  const payload = requireAdminAuth(request);

  await connectToDatabase();
  const user = await User.findById(payload.userId).select(
    "name email role mustChangePassword tokenVersion"
  );

  if (!user) {
    throw new AuthError("Administrator account not found. Please log in again.", 401);
  }

  if (user.role !== "admin") {
    throw new AuthError("Access denied. Administrator privileges required.", 403);
  }

  if (user.mustChangePassword) {
    throw new AuthError(
      "Initial password setup and email verification required before accessing administrative functions.",
      403
    );
  }

  const currentVersion = user.tokenVersion ?? 0;
  const tokenVersion = payload.tokenVersion ?? 0;
  if (tokenVersion !== currentVersion) {
    throw new AuthError(
      "Your session has expired because your password was changed. Please log in again.",
      401
    );
  }

  return {
    userId: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    tokenVersion: currentVersion,
  };
}
