import { connectToDatabase } from "@/lib/db";
import { EventModel } from "@/models";
import { requireAdminAuth, AuthError } from "@/lib/auth";
import { eventCreateSchema } from "@/lib/validations/event";
import { sanitizeNoSqlInput, escapeRegex } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Retrieves all events for admin management.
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
        { title: { $regex: term, $options: "i" } },
        { description: { $regex: term, $options: "i" } },
        { location: { $regex: term, $options: "i" } },
      ];
    }

    const [events, total] = await Promise.all([
      EventModel.find(query)
        .populate("createdBy", "name email")
        .sort({ date: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      EventModel.countDocuments(query),
    ]);

    return successResponse(
      events,
      "Events retrieved successfully",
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
 * Creates an event.
 * @param {Request} request
 */
export async function POST(request) {
  try {
    const admin = requireAdminAuth(request);

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = eventCreateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const created = await EventModel.create({
      ...parseResult.data,
      createdBy: admin.userId,
    });

    return successResponse(created, "Event created successfully", 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
