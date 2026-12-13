import { connectToDatabase } from "@/lib/db";
import { SchoolProfile } from "@/models";
import { requireAdminAuth, AuthError } from "@/lib/auth";
import { schoolProfileUpdateSchema } from "@/lib/validations/school-profile";
import { sanitizeNoSqlInput } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Retrieves school profile for admin editing.
 * @param {Request} request
 */
export async function GET(request) {
  try {
    requireAdminAuth(request);

    await connectToDatabase();

    const profile = await SchoolProfile.findOne().sort({ createdAt: -1 });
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
export async function PUT(request) {
  try {
    requireAdminAuth(request);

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

    const existing = await SchoolProfile.findOne().sort({ createdAt: -1 });
    let updated;

    if (existing) {
      updated = await SchoolProfile.findByIdAndUpdate(
        existing._id,
        { $set: parseResult.data },
        { new: true, runValidators: true }
      );
    } else {
      updated = await SchoolProfile.create({
        name: "Al-Qalam Grammar School",
        campus: "Muhammadi Town Arifwala Campus",
        ...parseResult.data,
      });
    }

    return successResponse(updated, "School profile updated successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
