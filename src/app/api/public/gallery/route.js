import { connectToDatabase } from "@/lib/db";
import { Gallery } from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";
import { escapeRegex } from "@/lib/sanitize";
import { withCache } from "@/lib/cache";

/**
 * Returns published gallery items for public visitors.
 * Supports ?page, ?limit (capped at 50), ?category, and ?search.
 * @param {Request} request
 */
async function getHandler(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "24", 10) || 24));
    const skip = (page - 1) * limit;

    await connectToDatabase();

    const query = { status: "published" };
    if (category && category.trim()) {
      query.category = { $regex: `^${escapeRegex(category.trim())}$`, $options: "i" };
    }
    if (search && search.trim()) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: term, $options: "i" } },
        { category: { $regex: term, $options: "i" } },
        { event: { $regex: term, $options: "i" } },
      ];
    }

    const [items, total, categories] = await Promise.all([
      Gallery.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).select("-__v"),
      Gallery.countDocuments(query),
      Gallery.distinct("category", { status: "published" }),
    ]);

    return successResponse(
      {
        items,
        categories,
      },
      "Published gallery items retrieved successfully",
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
