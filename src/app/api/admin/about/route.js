import { connectToDatabase } from "@/lib/db";
import { About } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { aboutCreateSchema } from "@/lib/validations/about";
import { sanitizeNoSqlInput, escapeRegex } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { invalidatesPublicCache } from "@/lib/cache";

/**
 * Retrieves all About sections for admin management.
 * Supports pagination (?page, ?limit up to 50) and ?search.
 * @param {Request} request
 */
export async function GET(request) {
  try {
    await requireActiveAdmin(request);

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "50", 10) || 50));
    const skip = (page - 1) * limit;

    await connectToDatabase();

    const query = {};
    if (search && search.trim()) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: term, $options: "i" } },
        { background: { $regex: term, $options: "i" } },
        { objectives: { $regex: term, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      About.find(query).sort({ order: 1, createdAt: 1 }).skip(skip).limit(limit),
      About.countDocuments(query),
    ]);

    return successResponse(items, "About sections retrieved successfully", 200, {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Creates a new About section document.
 * @param {Request} request
 */
async function postHandler(request) {
  try {
    await requireActiveAdmin(request);

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = aboutCreateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const created = await About.create(parseResult.data);

    return successResponse(created, "About section created successfully", 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const POST = invalidatesPublicCache(postHandler);
