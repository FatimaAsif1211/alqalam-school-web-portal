import { connectToDatabase } from "@/lib/db";
import { Gallery } from "@/models";
import { requireAdminAuth, AuthError } from "@/lib/auth";
import { isValidObjectId } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Publishes a gallery item.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function PATCH(request, context) {
  try {
    requireAdminAuth(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid gallery item ID format", 400);
    }

    await connectToDatabase();

    const updated = await Gallery.findByIdAndUpdate(
      id,
      { $set: { status: "published" } },
      { new: true }
    );

    if (!updated) {
      return errorResponse("Gallery item not found", 404);
    }

    return successResponse(updated, "Gallery item published successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
