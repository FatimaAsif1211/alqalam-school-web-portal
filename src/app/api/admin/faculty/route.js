import { connectToDatabase } from "@/lib/db";
import { Faculty } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { facultyCreateSchema } from "@/lib/validations/faculty";
import { sanitizeNoSqlInput, escapeRegex } from "@/lib/sanitize";
import { recordAuditLog } from "@/lib/audit";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { invalidatesPublicCache } from "@/lib/cache";

/**
 * Retrieves all faculty records for admin management.
 * Supports ?page, ?limit (capped at 50), ?subject, and ?search.
 * @param {Request} request
 */
export async function GET(request) {
  try {
    await requireActiveAdmin(request);

    const { searchParams } = new URL(request.url);
    const subject = searchParams.get("subject");
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));
    const skip = (page - 1) * limit;

    await connectToDatabase();

    const query = {};
    if (subject && subject.trim()) {
      query.subject = { $regex: `^${escapeRegex(subject.trim())}$`, $options: "i" };
    }
    if (search && search.trim()) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: term, $options: "i" } },
        { subject: { $regex: term, $options: "i" } },
        { designation: { $regex: term, $options: "i" } },
        { qualification: { $regex: term, $options: "i" } },
      ];
    }

    const [faculty, total] = await Promise.all([
      Faculty.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Faculty.countDocuments(query),
    ]);

    return successResponse(
      faculty,
      "Faculty records retrieved successfully",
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
 * Adds a new faculty member.
 * @param {Request} request
 */
async function postHandler(request) {
  try {
    const admin = await requireActiveAdmin(request);

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = facultyCreateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const created = await Faculty.create({
      ...parseResult.data,
      userId: parseResult.data.userId || admin.userId,
      updatedBy: admin.userId,
    });

    await recordAuditLog({
      admin,
      action: "CREATE",
      resourceType: "Faculty",
      resourceId: created._id,
      resourceTitle: created.name,
      details: `Added faculty member (${created.designation})`,
    });

    return successResponse(created, "Faculty member added successfully", 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const POST = invalidatesPublicCache(postHandler);
