import { connectToDatabase } from "@/lib/db";
import { ClassModel } from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";
import { escapeRegex } from "@/lib/sanitize";
import { withCache } from "@/lib/cache";

/**
 * Returns published classes for public visitors.
 * Supports ?page, ?limit (capped at 50), and ?search.
 * @param {Request} request
 */
async function getHandler(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || searchParams.get("q");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));
    const skip = (page - 1) * limit;

    await connectToDatabase();

    const query = { status: "published" };
    if (search && search.trim()) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: term, $options: "i" } },
        { description: { $regex: term, $options: "i" } },
        { eligibility: { $regex: term, $options: "i" } },
      ];
    }

    const [classes, total] = await Promise.all([
      ClassModel.find(query).sort({ name: 1 }).skip(skip).limit(limit),
      ClassModel.countDocuments(query),
    ]);

    return successResponse(
      classes,
      "Published academic classes retrieved successfully",
      200,
      {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      }
    );
  } catch (error) {
    return serverErrorResponse(error);
  }
}

export const GET = withCache(getHandler);
