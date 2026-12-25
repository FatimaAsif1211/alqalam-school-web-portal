import { connectToDatabase } from "@/lib/db";
import { User } from "@/models";
import { forgotPasswordSchema } from "@/lib/validations/password-recovery";
import { sanitizeNoSqlInput } from "@/lib/sanitize";
import { getClientIp } from "@/lib/rate-limit";
import { createAndSendVerification } from "@/lib/verification";
import {
  isEmailConfigured,
  EmailConfigError,
  EmailDeliveryError,
} from "@/lib/email";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { checkRateLimitShared } from "@/lib/redis-rate-limit";

const FORGOT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const FORGOT_MAX_PER_IP = 5;
const FORGOT_MAX_PER_EMAIL = 3;

const GENERIC_SUCCESS_MSG =
  "If an administrator account is registered with this email address, a verification link has been sent. Please check your inbox.";

/**
 * Initiates admin password recovery (or initial setup verification if mustChangePassword is true)
 * via Gmail SMTP without disclosing whether an email address is registered.
 * @param {Request} request
 */
export async function POST(request) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = forgotPasswordSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    const { email } = parseResult.data;
    const ip = getClientIp(request);

    const ipLimit = await checkRateLimitShared(`forgot:ip:${ip}`, FORGOT_MAX_PER_IP, FORGOT_WINDOW_MS);
    const emailLimit = await checkRateLimitShared(
      `forgot:email:${ip}:${email}`,
      FORGOT_MAX_PER_EMAIL,
      FORGOT_WINDOW_MS
    );
    if (!ipLimit.allowed || !emailLimit.allowed) {
      return errorResponse(
        "Too many password recovery requests. Please try again later.",
        429
      );
    }

    if (!isEmailConfigured()) {
      return errorResponse(
        "Email verification service is not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD in your environment.",
        503
      );
    }

    await connectToDatabase();

    const user = await User.findOne({ email, role: "admin" });
    if (user && user.role === "admin") {
      const purpose = user.mustChangePassword ? "initial_setup" : "password_reset";
      await createAndSendVerification({ user, purpose });
    }

    // Generic response prevents account enumeration
    return successResponse({ sent: true }, GENERIC_SUCCESS_MSG);
  } catch (error) {
    if (error instanceof EmailConfigError || error instanceof EmailDeliveryError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
