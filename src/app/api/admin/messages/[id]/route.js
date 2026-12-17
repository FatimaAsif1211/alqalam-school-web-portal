import { connectToDatabase } from "@/lib/db";
import { ContactMessage } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { contactStatusUpdateSchema } from "@/lib/validations/contact";
import { sanitizeNoSqlInput, isValidObjectId } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Retrieves a single contact message by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function GET(request, context) {
  try {
    await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid message ID format", 400);
    }

    await connectToDatabase();

    const message = await ContactMessage.findById(id);
    if (!message) {
      return errorResponse("Contact message not found", 404);
    }

    return successResponse(message, "Contact message retrieved successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Updates message read status.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function PATCH(request, context) {
  try {
    await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid message ID format", 400);
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = contactStatusUpdateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const updated = await ContactMessage.findByIdAndUpdate(
      id,
      { $set: { isRead: parseResult.data.isRead } },
      { new: true }
    );

    if (!updated) {
      return errorResponse("Contact message not found", 404);
    }

    return successResponse(
      updated,
      `Message marked as ${updated.isRead ? "read" : "unread"}`
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Deletes a contact message by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function DELETE(request, context) {
  try {
    await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid message ID format", 400);
    }

    await connectToDatabase();

    const deleted = await ContactMessage.findByIdAndDelete(id);
    if (!deleted) {
      return errorResponse("Contact message not found", 404);
    }

    return successResponse(
      { id, deleted: true },
      "Contact message deleted successfully"
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
