import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models";
import {
  requireActiveAdmin,
  extractBearerToken,
  revokeToken,
  AuthError,
} from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validations/change-password";
import { sanitizeNoSqlInput } from "@/lib/sanitize";
import { recordAuditLog } from "@/lib/audit";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Handles authenticated administrator password change.
 * Rejects accounts with mustChangePassword: true (must complete email verification first).
 * Increments tokenVersion and revokes current token to invalidate existing sessions.
 * @param {Request} request
 */
export async function PATCH(request) {
  try {
    const admin = await requireActiveAdmin(request);

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = changePasswordSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    const { currentPassword, newPassword } = parseResult.data;

    await connectToDatabase();

    const user = await User.findById(admin.userId);
    if (!user || user.role !== "admin") {
      return errorResponse("User not found", 404);
    }

    const isCurrentMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isCurrentMatch) {
      return errorResponse("Current password is incorrect", 400);
    }

    const isSameAsCurrent = await bcrypt.compare(newPassword, user.passwordHash);
    if (isSameAsCurrent) {
      return errorResponse(
        "New password must be different from your current password",
        400
      );
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    user.passwordHash = newHash;
    user.mustChangePassword = false;
    user.passwordChangedAt = new Date();
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();

    // Revoke current Bearer token and rely on incremented tokenVersion for all prior JWTs
    const currentToken = extractBearerToken(request);
    if (currentToken) {
      revokeToken(currentToken);
    }

    await recordAuditLog({
      admin,
      action: "UPDATE",
      resourceType: "User",
      resourceId: user._id.toString(),
      resourceTitle: user.email,
      details: "Administrator changed password and invalidated prior sessions",
    });

    return successResponse(
      { updated: true, reauthRequired: true },
      "Password has been changed successfully. Please sign in with your new password."
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
