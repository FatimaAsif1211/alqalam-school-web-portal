import { connectToDatabase } from "@/lib/db";
import { SchoolProfile } from "@/models";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";
import { withCache } from "@/lib/cache";

/**
 * Returns public official school profile.
 */
async function getHandler() {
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

getHandler.cacheName = "/api/public/profile";
export const GET = withCache(getHandler);
