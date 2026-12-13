import { connectToDatabase } from "@/lib/db";
import { User } from "@/models";
import { comparePassword, signJwtToken } from "@/lib/auth";
import { loginSchema } from "@/lib/validations/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_MAX_ATTEMPTS = 5;

/**
 * Handles administrator login with rate limiting and generic error messages.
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

    const limitStatus = checkRateLimit(rateLimitKey, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS);
    if (!limitStatus.allowed) {
      return errorResponse(
        "Too many login attempts. Please try again later.",
        429
      );
    }

    await connectToDatabase();

    const user = await User.findOne({ email });
    if (!user) {
      // Generic error message to prevent account enumeration
      return errorResponse("Invalid email or password", 401);
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      // Generic error message
      return errorResponse("Invalid email or password", 401);
    }

    const token = signJwtToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return successResponse(
      {
        token,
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
    return serverErrorResponse(error);
  }
}
