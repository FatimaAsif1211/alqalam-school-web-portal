import { connectToDatabase } from "@/lib/db";
import { Announcement } from "@/models";
import { requireAdminAuth, AuthError } from "@/lib/auth";
import { isValidObjectId } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Publishes an announcement.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function PATCH(request, context) {
  try {
    requireAdminAuth(request);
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
        },
      },
      { new: true }
    );

    if (!updated) {
      return errorResponse("Announcement not found", 404);
    }

    return successResponse(updated, "Announcement published successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
