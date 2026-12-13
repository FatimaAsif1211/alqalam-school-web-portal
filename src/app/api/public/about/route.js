import { connectToDatabase } from "@/lib/db";
import { About } from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";

/**
 * Returns public About school information sorted by order.
 */
export async function GET() {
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
