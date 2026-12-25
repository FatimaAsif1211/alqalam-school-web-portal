import { connectToDatabase } from "@/lib/db";
import { User } from "@/models";
import { comparePassword, signJwtToken, getJwtExpiresIn } from "@/lib/auth";
import { loginSchema } from "@/lib/validations/auth";
import { getClientIp } from "@/lib/rate-limit";
import { createAndSendVerification } from "@/lib/verification";
import { EmailConfigError, EmailDeliveryError } from "@/lib/email";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { checkRateLimitShared } from "@/lib/redis-rate-limit";

const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_MAX_ATTEMPTS = 5;
const SETUP_EMAIL_MAX_ATTEMPTS = 3;

/**
 * Handles administrator login with rate limiting, generic error messages,
 * and mandatory email verification for temporary passwords (mustChangePassword).
 * @param {Request} request
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const parseResult = loginSchema.safeParse(body);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    const { email, password } = parseResult.data;
    const ip = getClientIp(request);
    const rateLimitKey = `login:${ip}:${email.toLowerCase()}`;

    const limitStatus = await checkRateLimitShared(rateLimitKey, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS);
    if (!limitStatus.allowed) {
      return errorResponse(
        "Too many login attempts. Please try again later.",
        429
      );
    }

    await connectToDatabase();

    const user = await User.findOne({ email });
    if (!user || user.role !== "admin") {
      return errorResponse("Invalid email or password", 401);
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return errorResponse("Invalid email or password", 401);
    }

    // Enforce mandatory email verification & password change for accounts with temporary passwords
    if (user.mustChangePassword) {
      const emailLimit = await checkRateLimitShared(
        `setup-email:${ip}:${user.email}`,
        SETUP_EMAIL_MAX_ATTEMPTS,
        LOGIN_WINDOW_MS
      );
      if (!emailLimit.allowed) {
        return errorResponse(
          "Too many verification email requests. Please wait before trying again.",
          429
        );
      }

      await createAndSendVerification({
        user,
        purpose: "initial_setup",
      });

      return successResponse(
        {
          requiresPasswordSetup: true,
          emailSent: true,
        },
        "Initial password setup required. A verification link has been sent to your registered email address."
      );
    }

    const token = signJwtToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    });
    const expiresIn = getJwtExpiresIn();
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

    return successResponse(
      {
        token,
        expiresIn,
        expiresAt,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      "Login successful"
    );
  } catch (error) {
    if (error instanceof EmailConfigError || error instanceof EmailDeliveryError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
