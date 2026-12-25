import { connectToDatabase } from "@/lib/db";
import { EventModel } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { eventUpdateSchema } from "@/lib/validations/event";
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
 * Retrieves a single event by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function GET(request, context) {
  try {
    await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid event ID format", 400);
    }

    await connectToDatabase();

    const record = await EventModel.findById(id)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .populate("publishedBy", "name email");
    if (!record) {
      return errorResponse("Event not found", 404);
    }

    return successResponse(record, "Event retrieved successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Updates an event by ID (including draft/published state).
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function putHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid event ID format", 400);
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = eventUpdateSchema.safeParse(cleanBody);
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

    const updated = await EventModel.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return errorResponse("Event not found", 404);
    }

    await recordAuditLog({
      admin,
      action: "UPDATE",
      resourceType: "Event",
      resourceId: updated._id,
      resourceTitle: updated.title,
      details: `Updated event (status: ${updated.status})`,
    });

    return successResponse(updated, "Event updated successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Deletes an event by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function deleteHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid event ID format", 400);
    }

    await connectToDatabase();

    const deleted = await EventModel.findByIdAndDelete(id);
    if (!deleted) {
      return errorResponse("Event not found", 404);
    }

    await recordAuditLog({
      admin,
      action: "DELETE",
      resourceType: "Event",
      resourceId: id,
      resourceTitle: deleted.title,
      details: "Deleted event",
    });

    return successResponse(
      { id, deleted: true },
      "Event deleted successfully"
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
