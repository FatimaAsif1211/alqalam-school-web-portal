import { connectToDatabase } from "@/lib/db";
import { About } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { aboutUpdateSchema } from "@/lib/validations/about";
import { sanitizeNoSqlInput, isValidObjectId } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { invalidatesPublicCache } from "@/lib/cache";

/**
 * Retrieves a single About section by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function GET(request, context) {
  try {
    await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid About section ID format", 400);
    }

    await connectToDatabase();

    const record = await About.findById(id);
    if (!record) {
      return errorResponse("About section not found", 404);
    }

    return successResponse(record, "About section retrieved successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Updates an About section by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function putHandler(request, context) {
  try {
    await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid About section ID format", 400);
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = aboutUpdateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const updated = await About.findByIdAndUpdate(
      id,
      { $set: parseResult.data },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return errorResponse("About section not found", 404);
    }

    return successResponse(updated, "About section updated successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Deletes an About section by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function deleteHandler(request, context) {
  try {
    await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid About section ID format", 400);
    }

    await connectToDatabase();

    const deleted = await About.findByIdAndDelete(id);
    if (!deleted) {
      return errorResponse("About section not found", 404);
    }

    return successResponse({ id, deleted: true }, "About section deleted successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const PUT = invalidatesPublicCache(putHandler);

export const DELETE = invalidatesPublicCache(deleteHandler);
