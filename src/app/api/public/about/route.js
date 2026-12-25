import { connectToDatabase } from "@/lib/db";
import { About } from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";
import { withCache } from "@/lib/cache";

/**
 * Returns public About school information sorted by order.
 */
async function getHandler() {
  try {
    await connectToDatabase();

    const sections = await About.find().sort({ order: 1, createdAt: 1 });

    return successResponse(
      sections,
      "About information retrieved successfully",
      200,
      { total: sections.length }
    );
  } catch (error) {
    return serverErrorResponse(error);
  }
}

getHandler.cacheName = "/api/public/about";
export const GET = withCache(getHandler);
