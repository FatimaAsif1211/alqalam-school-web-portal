import { connectToDatabase } from "@/lib/db";
import { Announcement } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { announcementCreateSchema } from "@/lib/validations/announcement";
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
 * Retrieves announcements for admin management.
 * Supports ?page, ?limit (capped at 50), ?status, and ?search.
 * @param {Request} request
 */
export async function GET(request) {
  try {
    await requireActiveAdmin(request);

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
      ];
    }

    const [announcements, total] = await Promise.all([
      Announcement.find(query)
        .populate("createdBy", "name email")
        .populate("updatedBy", "name email")
        .populate("publishedBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Announcement.countDocuments(query),
    ]);

    return successResponse(
      announcements,
      "Announcements retrieved successfully",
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
 * Creates an announcement.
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
    const parseResult = announcementCreateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const created = await Announcement.create({
      ...parseResult.data,
      createdBy: admin.userId,
      updatedBy: admin.userId,
      publishedBy: parseResult.data.status === "published" ? admin.userId : undefined,
      publishedAt: parseResult.data.status === "published" ? new Date() : undefined,
    });

    await recordAuditLog({
      admin,
      action: "CREATE",
      resourceType: "Announcement",
      resourceId: created._id,
      resourceTitle: created.title,
      details: `Created announcement with status ${created.status}`,
    });

    return successResponse(created, "Announcement created successfully", 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const POST = invalidatesPublicCache(postHandler);
