import { connectToDatabase } from "@/lib/db";
import { ClassModel } from "@/models";
import { requireAdminAuth, AuthError } from "@/lib/auth";
import { classCreateSchema } from "@/lib/validations/class";
import { sanitizeNoSqlInput, escapeRegex } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Retrieves all classes for admin management.
 * Supports ?page, ?limit (capped at 50), ?status, and ?search.
 * @param {Request} request
 */
export async function GET(request) {
  try {
    requireAdminAuth(request);

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));
    const skip = (page - 1) * limit;

    await connectToDatabase();

    const query = {};
    if (status === "published" || status === "draft") {
      query.status = status;
    }
    if (search && search.trim()) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: term, $options: "i" } },
        { description: { $regex: term, $options: "i" } },
        { eligibility: { $regex: term, $options: "i" } },
      ];
    }

    const [classes, total] = await Promise.all([
      ClassModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      ClassModel.countDocuments(query),
    ]);

    return successResponse(
      classes,
      "Classes retrieved successfully",
      200,
      {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      }
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Creates a new class.
 * @param {Request} request
 */
export async function POST(request) {
  try {
    requireAdminAuth(request);

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = classCreateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const created = await ClassModel.create(parseResult.data);

    return successResponse(created, "Class created successfully", 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
