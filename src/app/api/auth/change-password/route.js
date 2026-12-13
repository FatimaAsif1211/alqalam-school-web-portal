import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models";
import { requireAdminAuth, AuthError } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validations/change-password";
import { sanitizeNoSqlInput } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Handles administrator password change.
 * @param {Request} request
 */
export async function PATCH(request) {
  try {
    const admin = requireAdminAuth(request);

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
    if (!user) {
      return errorResponse("User not found", 404);
    }

    const isCurrentMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isCurrentMatch) {
      return errorResponse("Current password is incorrect", 400);
    }

    // Hash with bcrypt work factor (cost) of 12 as required
    const newHash = await bcrypt.hash(newPassword, 12);
    user.passwordHash = newHash;
    await user.save();

    return successResponse(
      { updated: true },
      "Password has been changed successfully"
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
