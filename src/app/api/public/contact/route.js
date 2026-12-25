import { connectToDatabase } from "@/lib/db";
import { ContactMessage } from "@/models";
import { contactCreateSchema } from "@/lib/validations/contact";
import { sanitizeNoSqlInput } from "@/lib/sanitize";
import { getClientIp } from "@/lib/rate-limit";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { checkRateLimitShared } from "@/lib/redis-rate-limit";

const CONTACT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const CONTACT_MAX_ATTEMPTS = 3;

/**
 * Handles public visitor contact form inquiries with rate limiting.
 * @param {Request} request
 */
export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rateLimitKey = `contact:${ip}`;

    const limitStatus = await checkRateLimitShared(rateLimitKey, CONTACT_MAX_ATTEMPTS, CONTACT_WINDOW_MS);
    if (!limitStatus.allowed) {
      return errorResponse(
        "Too many contact submissions from your IP. Please try again later.",
        429
      );
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = contactCreateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const newMessage = await ContactMessage.create({
      ...parseResult.data,
      isRead: false,
    });

    return successResponse(
      {
        id: newMessage._id.toString(),
        name: newMessage.name,
        email: newMessage.email,
        subject: newMessage.subject,
        createdAt: newMessage.createdAt,
      },
      "Your message has been received. School administration will review your inquiry.",
      201
    );
  } catch (error) {
    return serverErrorResponse(error);
  }
}
