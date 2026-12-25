import { connectToDatabase } from "@/lib/db";
import { Faculty } from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";
import { escapeRegex } from "@/lib/sanitize";
import { withCache } from "@/lib/cache";

/**
 * Returns faculty directory for public visitors.
 * Supports ?page, ?limit (capped at 50), ?subject, and ?search.
 * @param {Request} request
 */
async function getHandler(request) {
  try {
    const { searchParams } = new URL(request.url);
    const subject = searchParams.get("subject");
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));
    const skip = (page - 1) * limit;

    await connectToDatabase();

    const query = {};
    if (subject && subject.trim()) {
      query.subject = { $regex: `^${escapeRegex(subject.trim())}$`, $options: "i" };
    }
    if (search && search.trim()) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: term, $options: "i" } },
        { subject: { $regex: term, $options: "i" } },
        { designation: { $regex: term, $options: "i" } },
        { qualification: { $regex: term, $options: "i" } },
      ];
    }

    const [faculty, total] = await Promise.all([
      Faculty.find(query).sort({ name: 1 }).skip(skip).limit(limit),
      Faculty.countDocuments(query),
    ]);

    return successResponse(
      faculty,
      "Faculty directory retrieved successfully",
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
