import { connectToDatabase } from "@/lib/db";
import { Gallery } from "@/models";
import { requireAdminAuth, AuthError } from "@/lib/auth";
import { galleryUpdateSchema } from "@/lib/validations/gallery";
import { sanitizeNoSqlInput, isValidObjectId } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Retrieves a single gallery item by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function GET(request, context) {
  try {
    requireAdminAuth(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid gallery item ID format", 400);
    }

    await connectToDatabase();

    const record = await Gallery.findById(id).populate("createdBy", "name email");
    if (!record) {
      return errorResponse("Gallery item not found", 404);
    }

    return successResponse(record, "Gallery item retrieved successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Updates a gallery item by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function PUT(request, context) {
  try {
    requireAdminAuth(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid gallery item ID format", 400);
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = galleryUpdateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const updated = await Gallery.findByIdAndUpdate(
      id,
      { $set: parseResult.data },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return errorResponse("Gallery item not found", 404);
    }

    return successResponse(updated, "Gallery item updated successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Deletes a gallery item by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function DELETE(request, context) {
  try {
    requireAdminAuth(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid gallery item ID format", 400);
    }

    await connectToDatabase();

    const deleted = await Gallery.findByIdAndDelete(id);
    if (!deleted) {
      return errorResponse("Gallery item not found", 404);
    }

    return successResponse(
      { id, deleted: true },
      "Gallery item deleted successfully"
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
