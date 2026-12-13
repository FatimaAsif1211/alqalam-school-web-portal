import { connectToDatabase } from "@/lib/db";
import { EventModel } from "@/models";
import { requireAdminAuth, AuthError } from "@/lib/auth";
import { isValidObjectId } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Unpublishes an event (sets status to draft).
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function PATCH(request, context) {
  try {
    requireAdminAuth(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid event ID format", 400);
    }

    await connectToDatabase();

    const updated = await EventModel.findByIdAndUpdate(
      id,
      { $set: { status: "draft" } },
      { new: true }
    );

    if (!updated) {
      return errorResponse("Event not found", 404);
    }

    return successResponse(updated, "Event moved to drafts");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
