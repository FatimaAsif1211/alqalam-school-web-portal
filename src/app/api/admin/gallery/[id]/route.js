import { v2 as cloudinary } from "cloudinary";
import { connectToDatabase } from "@/lib/db";
import { Gallery } from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import { galleryUpdateSchema } from "@/lib/validations/gallery";
import { sanitizeNoSqlInput, isValidObjectId } from "@/lib/sanitize";
import { recordAuditLog } from "@/lib/audit";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { invalidatesPublicCache } from "@/lib/cache";

/**
 * Retrieves a single gallery item by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
export async function GET(request, context) {
  try {
    await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid gallery item ID format", 400);
    }

    await connectToDatabase();

    const record = await Gallery.findById(id)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .populate("publishedBy", "name email");
    if (!record) {
      return errorResponse("Gallery item not found", 404);
    }

    return successResponse(record, "Gallery item retrieved successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Updates a gallery item by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function putHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid gallery item ID format", 400);
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return errorResponse("Request body must be a valid JSON object", 400);
    }

    const cleanBody = sanitizeNoSqlInput(rawBody);
    const parseResult = galleryUpdateSchema.safeParse(cleanBody);
    if (!parseResult.success) {
      return validationErrorResponse(parseResult.error);
    }

    await connectToDatabase();

    const updateFields = {
      ...parseResult.data,
      updatedBy: admin.userId,
    };
    if (parseResult.data.status === "published") {
      updateFields.publishedAt = new Date();
      updateFields.publishedBy = admin.userId;
    }

    const updated = await Gallery.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return errorResponse("Gallery item not found", 404);
    }

    await recordAuditLog({
      admin,
      action: "UPDATE",
      resourceType: "Gallery",
      resourceId: updated._id,
      resourceTitle: updated.title || updated.category,
      details: `Updated gallery item (status: ${updated.status})`,
    });

    return successResponse(updated, "Gallery item updated successfully");
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

/**
 * Deletes a gallery item by ID.
 * @param {Request} request
 * @param {{ params: Promise<{ id: string }> }} context
 */
async function deleteHandler(request, context) {
  try {
    const admin = await requireActiveAdmin(request);
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid gallery item ID format", 400);
    }

    await connectToDatabase();

    const deleted = await Gallery.findByIdAndDelete(id);
    if (!deleted) {
      return errorResponse("Gallery item not found", 404);
    }

    // Safely remove associated Cloudinary image if publicId and credentials are present
    if (
      deleted.publicId &&
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      try {
        cloudinary.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET,
          secure: true,
        });
        await cloudinary.uploader.destroy(deleted.publicId);
      } catch (cloudErr) {
        console.error("[Cloudinary Cleanup Warning]:", cloudErr?.message || cloudErr);
      }
    }

    await recordAuditLog({
      admin,
      action: "DELETE",
      resourceType: "Gallery",
      resourceId: id,
      resourceTitle: deleted.title || deleted.category,
      details: "Deleted gallery item",
    });

    return successResponse(
      { id, deleted: true },
      "Gallery item deleted successfully"
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}

export const PUT = invalidatesPublicCache(putHandler);

export const DELETE = invalidatesPublicCache(deleteHandler);
