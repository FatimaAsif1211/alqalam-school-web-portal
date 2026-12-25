import { connectToDatabase } from "@/lib/db";
import { Faculty } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { facultyUpdateSchema } from "@/lib/validations/faculty";
import { sanitizeNoSqlInput, isValidObjectId } from "@/lib/sanitize";
import { recordAuditLog } from "@/lib/audit";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { invalidatesPublicCache } from "@/lib/cache";

/**
 * Retrieves a single faculty member by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function GET(request, context) {
  try {
    await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid faculty ID format", 400);
    }

    await connectToDatabase();

    const faculty = await Faculty.findById(id);
    if (!faculty) {
      return errorResponse("Faculty record not found", 404);
    }

    return successResponse(faculty, "Faculty record retrieved successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Updates a faculty member by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function putHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid faculty ID format", 400);
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = facultyUpdateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const updated = await Faculty.findByIdAndUpdate(
      id,
      { $set: { ...parseResult.data, updatedBy: admin.userId } },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return errorResponse("Faculty record not found", 404);
    }

    await recordAuditLog({
      admin,
      action: "UPDATE",
      resourceType: "Faculty",
      resourceId: updated._id,
      resourceTitle: updated.name,
      details: "Updated faculty record",
    });

    return successResponse(updated, "Faculty record updated successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Deletes a faculty member by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function deleteHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid faculty ID format", 400);
    }

    await connectToDatabase();

    const deleted = await Faculty.findByIdAndDelete(id);
    if (!deleted) {
      return errorResponse("Faculty record not found", 404);
    }

    await recordAuditLog({
      admin,
      action: "DELETE",
      resourceType: "Faculty",
      resourceId: id,
      resourceTitle: deleted.name,
      details: "Deleted faculty record",
    });

    return successResponse(
      { id, deleted: true },
      "Faculty record deleted successfully"
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const PUT = invalidatesPublicCache(putHandler);

export const DELETE = invalidatesPublicCache(deleteHandler);
