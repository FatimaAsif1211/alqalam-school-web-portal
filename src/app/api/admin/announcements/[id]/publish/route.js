import { connectToDatabase } from "@/lib/db";
import { Announcement } from "@/models";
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
 * Publishes an announcement.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function patchHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid announcement ID format", 400);
    }

    await connectToDatabase();

    const updated = await Announcement.findByIdAndUpdate(
      id,
      {
        $set: {
          status: "published",
          publishedAt: new Date(),
          publishedBy: admin.userId,
          updatedBy: admin.userId,
        },
      },
      { new: true }
    );

    if (!updated) {
      return errorResponse("Announcement not found", 404);
    }

    await recordAuditLog({
      admin,
      action: "PUBLISH",
      resourceType: "Announcement",
      resourceId: updated._id,
      resourceTitle: updated.title,
      details: "Published announcement",
    });

    return successResponse(updated, "Announcement published successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const PATCH = invalidatesPublicCache(patchHandler);
