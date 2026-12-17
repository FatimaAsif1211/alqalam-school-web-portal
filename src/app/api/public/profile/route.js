import { connectToDatabase } from "@/lib/db";
import { SchoolProfile } from "@/models";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

/**
 * Returns public official school profile.
 */
export async function GET() {
  try {
    await connectToDatabase();

    const profile = await SchoolProfile.findOne().sort({ updatedAt: -1, createdAt: -1 });
    if (!profile) {
      return errorResponse("School profile not found", 404);
    }

    return successResponse(profile, "School profile retrieved successfully");
  } catch (error) {
    return serverErrorResponse(error);
  }
}
