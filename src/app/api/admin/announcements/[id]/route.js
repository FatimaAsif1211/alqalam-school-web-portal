import { connectToDatabase } from "@/lib/db";
import { Announcement } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { announcementUpdateSchema } from "@/lib/validations/announcement";
import { sanitizeNoSqlInput, isValidObjectId } from "@/lib/sanitize";
import { recordAuditLog } from "@/lib/audit";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { invalidatesPublicCache } from "@/lib/cache";

/**
 * Retrieves a single announcement by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function GET(request, context) {
  try {
    await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid announcement ID format", 400);
    }

    await connectToDatabase();

    const record = await Announcement.findById(id)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .populate("publishedBy", "name email");
    if (!record) {
      return errorResponse("Announcement not found", 404);
    }

    return successResponse(record, "Announcement retrieved successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Updates an announcement by ID (including draft/published state).
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function putHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid announcement ID format", 400);
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = announcementUpdateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const updateFields = {
      ...parseResult.data,
      updatedBy: admin.userId,
    };
    if (parseResult.data.status === "published") {
      updateFields.publishedAt = new Date();
      updateFields.publishedBy = admin.userId;
    }

    const updated = await Announcement.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return errorResponse("Announcement not found", 404);
    }

    await recordAuditLog({
      admin,
      action: "UPDATE",
      resourceType: "Announcement",
      resourceId: updated._id,
      resourceTitle: updated.title,
      details: `Updated announcement (status: ${updated.status})`,
    });

    return successResponse(updated, "Announcement updated successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Deletes an announcement by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function deleteHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid announcement ID format", 400);
    }

    await connectToDatabase();

    const deleted = await Announcement.findByIdAndDelete(id);
    if (!deleted) {
      return errorResponse("Announcement not found", 404);
    }

    await recordAuditLog({
      admin,
      action: "DELETE",
      resourceType: "Announcement",
      resourceId: id,
      resourceTitle: deleted.title,
      details: "Deleted announcement",
    });

    return successResponse(
      { id, deleted: true },
      "Announcement deleted successfully"
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const PUT = invalidatesPublicCache(putHandler);

export const DELETE = invalidatesPublicCache(deleteHandler);
