import { connectToDatabase } from "@/lib/db";
import { Gallery } from "@/models";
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
 * Publishes a gallery item.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function patchHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid gallery item ID format", 400);
    }

    await connectToDatabase();

    const updated = await Gallery.findByIdAndUpdate(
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
      return errorResponse("Gallery item not found", 404);
    }

    await recordAuditLog({
      admin,
      action: "PUBLISH",
      resourceType: "Gallery",
      resourceId: updated._id,
      resourceTitle: updated.title || updated.category,
      details: "Published gallery item",
    });

    return successResponse(updated, "Gallery item published successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const PATCH = invalidatesPublicCache(patchHandler);
