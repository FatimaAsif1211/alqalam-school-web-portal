import { connectToDatabase } from "@/lib/db";
import { SchoolProfile } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { schoolProfileUpdateSchema } from "@/lib/validations/school-profile";
import { sanitizeNoSqlInput } from "@/lib/sanitize";
import { recordAuditLog } from "@/lib/audit";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { invalidatesPublicCache } from "@/lib/cache";

/**
 * Retrieves school profile for admin editing.
 * @param {Request} request
 */
export async function GET(request) {
  try {
    await requireActiveAdmin(request);

    await connectToDatabase();

    const profile = await SchoolProfile.findOne().sort({ updatedAt: -1, createdAt: -1 });
    return successResponse(profile, "School profile retrieved successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Updates school profile fields.
 * @param {Request} request
 */
async function putHandler(request) {
  try {
    const admin = await requireActiveAdmin(request);

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = schoolProfileUpdateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const existing = await SchoolProfile.findOne().sort({ updatedAt: -1, createdAt: -1 });
    let updated;

    if (existing) {
      updated = await SchoolProfile.findByIdAndUpdate(
        existing._id,
        { $set: { ...parseResult.data, updatedBy: admin.userId } },
        { new: true, runValidators: true }
      );
    } else {
      updated = await SchoolProfile.create({
        name: "Al-Qalam Grammar School",
        campus: "Muhammadi Town Arifwala Campus",
        ...parseResult.data,
        updatedBy: admin.userId,
      });
    }

    await recordAuditLog({
      admin,
      action: "UPDATE",
      resourceType: "SchoolProfile",
      resourceId: updated._id,
      resourceTitle: updated.name,
      details: "Updated school profile and contact/location details",
    });

    return successResponse(updated, "School profile updated successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const PUT = invalidatesPublicCache(putHandler);
