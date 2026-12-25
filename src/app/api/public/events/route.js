import { connectToDatabase } from "@/lib/db";
import { EventModel } from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";
import { escapeRegex } from "@/lib/sanitize";
import { withCache } from "@/lib/cache";

/**
 * Returns published events for public visitors.
 * Supports ?page, ?limit (capped at 50), ?type (upcoming/past), and ?search.
 * @param {Request} request
 */
async function getHandler(request) {
  try {
    const { searchParams } = new URL(request.url);
    const filterType = searchParams.get("type"); // "upcoming", "past", or all published
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));
    const skip = (page - 1) * limit;

    await connectToDatabase();

    const query = { status: "published" };
    const now = new Date();

    if (filterType === "upcoming") {
      query.date = { $gte: now };
    } else if (filterType === "past") {
      query.date = { $lt: now };
    }

    if (search && search.trim()) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: term, $options: "i" } },
        { description: { $regex: term, $options: "i" } },
        { location: { $regex: term, $options: "i" } },
      ];
    }

    const sortOrder = filterType === "past" ? -1 : 1;
    const [events, total] = await Promise.all([
      EventModel.find(query)
        .sort({ date: sortOrder })
        .skip(skip)
        .limit(limit)
        .select("-__v"),
      EventModel.countDocuments(query),
    ]);

    return successResponse(
      events,
      "Published events retrieved successfully",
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
