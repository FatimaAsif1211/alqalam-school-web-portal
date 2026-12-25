import { connectToDatabase } from "@/lib/db";
import { EventModel } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { isValidObjectId } from "@/lib/sanitize";
import { recordAuditLog } from "@/lib/audit";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { invalidatesPublicCache } from "@/lib/cache";

/**
 * Unpublishes an event (sets status to draft).
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function patchHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid event ID format", 400);
    }

    await connectToDatabase();

    const updated = await EventModel.findByIdAndUpdate(
      id,
      { $set: { status: "draft", updatedBy: admin.userId } },
      { new: true }
    );

    if (!updated) {
      return errorResponse("Event not found", 404);
    }

    await recordAuditLog({
      admin,
      action: "UNPUBLISH",
      resourceType: "Event",
      resourceId: updated._id,
      resourceTitle: updated.title,
      details: "Unpublished event (moved to draft)",
    });

    return successResponse(updated, "Event moved to drafts");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const PATCH = invalidatesPublicCache(patchHandler);
