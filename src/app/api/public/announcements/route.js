import { connectToDatabase } from "@/lib/db";
import { Announcement } from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";
import { escapeRegex } from "@/lib/sanitize";
import { withCache } from "@/lib/cache";

/**
 * Returns published announcements for public visitors.
 * Supports ?page, ?limit (capped at 50), and ?search.
 * @param {Request} request
 */
async function getHandler(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10) || 10));
    const skip = (page - 1) * limit;

    await connectToDatabase();

    const query = { status: "published" };
    if (search && search.trim()) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: term, $options: "i" } },
        { description: { $regex: term, $options: "i" } },
      ];
    }

    const [announcements, total] = await Promise.all([
      Announcement.find(query)
        .sort({ publishDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-__v"),
      Announcement.countDocuments(query),
    ]);

    return successResponse(
      announcements,
      "Published announcements retrieved successfully",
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
