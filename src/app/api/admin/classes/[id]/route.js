import { connectToDatabase } from "@/lib/db";
import { ClassModel } from "@/models";
import { requireAdminAuth, AuthError } from "@/lib/auth";
import { classUpdateSchema } from "@/lib/validations/class";
import { sanitizeNoSqlInput, isValidObjectId } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Retrieves a single class by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function GET(request, context) {
  try {
    requireAdminAuth(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid class ID format", 400);
    }

    await connectToDatabase();

    const record = await ClassModel.findById(id);
    if (!record) {
      return errorResponse("Class record not found", 404);
    }

    return successResponse(record, "Class record retrieved successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Updates a class record by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function PUT(request, context) {
  try {
    requireAdminAuth(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid class ID format", 400);
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = classUpdateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const updated = await ClassModel.findByIdAndUpdate(
      id,
      { $set: parseResult.data },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return errorResponse("Class record not found", 404);
    }

    return successResponse(updated, "Class updated successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Deletes a class record by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function DELETE(request, context) {
  try {
    requireAdminAuth(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid class ID format", 400);
    }

    await connectToDatabase();

    const deleted = await ClassModel.findByIdAndDelete(id);
    if (!deleted) {
      return errorResponse("Class record not found", 404);
    }

    return successResponse(
      { id, deleted: true },
      "Class deleted successfully"
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
