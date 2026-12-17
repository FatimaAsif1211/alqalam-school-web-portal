import { connectToDatabase } from "@/lib/db";
import { AuditLog } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Retrieves recent administrative audit logs (NFR-11).
 * @param {Request} request
 */
export async function GET(request) {
  try {
    await requireActiveAdmin(request);

    const { searchParams } = new URL(request.url);
    const resourceType = searchParams.get("resourceType");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "25", 10) || 25));
    const skip = (page - 1) * limit;

    await connectToDatabase();

    const query = {};
    if (resourceType) {
      query.resourceType = resourceType;
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate("adminId", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      AuditLog.countDocuments(query),
    ]);

    return successResponse(logs, "Audit logs retrieved successfully", 200, {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
