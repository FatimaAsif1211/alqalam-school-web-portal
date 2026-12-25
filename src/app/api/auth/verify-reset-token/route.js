import { connectToDatabase } from "@/lib/db";
import { getClientIp } from "@/lib/rate-limit";
import { inspectVerificationToken } from "@/lib/verification";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { checkRateLimitShared } from "@/lib/redis-rate-limit";

const VERIFY_WINDOW_MS = 15 * 60 * 1000;
const VERIFY_MAX_ATTEMPTS = 20;

/**
 * Validates whether a verification token is active and unused without consuming it.
 * @param {Request} request
 */
export async function GET(request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimitShared(
      `verify-token:${ip}`,
      VERIFY_MAX_ATTEMPTS,
      VERIFY_WINDOW_MS
    );
    if (!limit.allowed) {
      return errorResponse("Too many verification attempts. Please try again later.", 429);
    }

    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token") || "";
    const purpose = searchParams.get("purpose") || undefined;

    await connectToDatabase();

    const result = await inspectVerificationToken(token, purpose);
    if (!result.valid) {
      return errorResponse(
        "This verification link is invalid or has expired. Please request a new one.",
        400
      );
    }

    return successResponse(
      {
        valid: true,
        purpose: result.purpose,
        expiresAt: result.expiresAt,
      },
      "Verification token is valid"
    );
  } catch (error) {
    return serverErrorResponse(error);
  }
}
