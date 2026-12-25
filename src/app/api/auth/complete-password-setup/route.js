import { connectToDatabase } from "@/lib/db";
import { completePasswordSetupSchema } from "@/lib/validations/password-recovery";
import { sanitizeNoSqlInput } from "@/lib/sanitize";
import { getClientIp } from "@/lib/rate-limit";
import { consumeVerificationTokenAndSetPassword } from "@/lib/verification";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { checkRateLimitShared } from "@/lib/redis-rate-limit";

const COMPLETE_WINDOW_MS = 15 * 60 * 1000;
const COMPLETE_MAX_ATTEMPTS = 10;

/**
 * Completes initial admin password setup or forgot-password reset using a single-use
 * email verification token.
 * @param {Request} request
 */
export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimitShared(
      `complete-setup:${ip}`,
      COMPLETE_MAX_ATTEMPTS,
      COMPLETE_WINDOW_MS
    );
    if (!limit.allowed) {
      return errorResponse("Too many attempts. Please try again later.", 429);
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = completePasswordSetupSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    const { token, purpose, newPassword } = parseResult.data;

    await connectToDatabase();

    const result = await consumeVerificationTokenAndSetPassword({
      rawToken: token,
      expectedPurpose: purpose,
      newPassword,
    });

    if (!result.ok) {
      return errorResponse(result.message, result.status || 400);
    }

    return successResponse(
      {
        completed: true,
        purpose: result.purpose,
      },
      result.purpose === "initial_setup"
        ? "Your administrator password has been set. You can now sign in to the dashboard."
        : "Your administrator password has been reset. You can now sign in with your new password."
    );
  } catch (error) {
    return serverErrorResponse(error);
  }
}
