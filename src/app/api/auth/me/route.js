import { connectToDatabase } from "@/lib/db";
import { User } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Returns current authenticated admin profile.
 * Rejects accounts with mustChangePassword: true or invalidated tokenVersion.
 * @param {Request} request
 */
export async function GET(request) {
  try {
    const admin = await requireActiveAdmin(request);

    await connectToDatabase();

    const user = await User.findById(admin.userId).select("-passwordHash");
    if (!user) {
      return errorResponse("User not found", 404);
    }

    return successResponse(
      {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: Boolean(user.mustChangePassword),
        createdAt: user.createdAt,
      },
      "Current user profile retrieved"
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
