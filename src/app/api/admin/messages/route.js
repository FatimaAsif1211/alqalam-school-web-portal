import { connectToDatabase } from "@/lib/db";
import { ContactMessage } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { escapeRegex } from "@/lib/sanitize";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Retrieves visitor contact messages for admin review.
 * Supports ?page, ?limit (capped at 50), ?status (unread/read), and ?search.
 * @param {Request} request
 */
export async function GET(request) {
  try {
    await requireActiveAdmin(request);

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));
    const skip = (page - 1) * limit;

    await connectToDatabase();

    const query = {};
    if (status === "unread") {
      query.isRead = false;
    } else if (status === "read") {
      query.isRead = true;
    }

    if (search && search.trim()) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: term, $options: "i" } },
        { email: { $regex: term, $options: "i" } },
        { subject: { $regex: term, $options: "i" } },
        { message: { $regex: term, $options: "i" } },
      ];
    }

    const [messages, total, unreadCount] = await Promise.all([
      ContactMessage.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      ContactMessage.countDocuments(query),
      ContactMessage.countDocuments({ isRead: false }),
    ]);

    return successResponse(
      {
        messages,
        unreadCount,
      },
      "Contact messages retrieved successfully",
      200,
      {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      }
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
