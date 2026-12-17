import { v2 as cloudinary } from "cloudinary";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function getCloudinaryEnv() {
  return {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || "").trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || "").trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || "").trim(),
  };
}

/**
 * Checks whether Cloudinary environment variables are configured.
 * @returns {boolean}
 */
function isCloudinaryConfigured() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryEnv();
  return Boolean(cloudName && apiKey && apiSecret);
}

/**
 * Configures Cloudinary SDK if credentials exist.
 */
function configureCloudinary() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryEnv();
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

/**
 * Detects real image MIME type by checking magic bytes.
 * @param {Buffer} buffer
 * @returns {string | null}
 */
function detectImageMimeType(buffer) {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF ... WEBP
  const isRiff =
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46;
  const isWebp =
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50;

  if (isRiff && isWebp) {
    return "image/webp";
  }

  return null;
}

/**
 * Handles image upload to Cloudinary folder "alqalam".
 * @param {Request} request
 */
export async function POST(request) {
  try {
    await requireActiveAdmin(request);

    if (!isCloudinaryConfigured()) {
      return errorResponse(
        "Cloudinary storage service is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your environment.",
        503
      );
    }

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return errorResponse("Invalid multipart form data", 400);
    }

    const file = formData.get("file") || formData.get("image");
    if (!file || typeof file !== "object" || typeof file.arrayBuffer !== "function") {
      return errorResponse("An image file is required under field 'file' or 'image'", 400);
    }

    if (file.size > MAX_FILE_SIZE) {
      return errorResponse(
        `File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds maximum allowed limit of 5 MB`,
        400
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const detectedMime = detectImageMimeType(buffer);
    if (!detectedMime) {
      return errorResponse(
        "Invalid file type. Only real JPEG, PNG, and WebP images are allowed.",
        400
      );
    }

    configureCloudinary();

    const base64Data = `data:${detectedMime};base64,${buffer.toString("base64")}`;
    const result = await cloudinary.uploader.upload(base64Data, {
      folder: "alqalam",
      resource_type: "image",
    });

    return successResponse(
      {
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        width: result.width,
        height: result.height,
        bytes: result.bytes,
      },
      "Image uploaded successfully",
      201
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    const cloudCode = error?.http_code || error?.error?.http_code;
    if (cloudCode === 401 || cloudCode === 403) {
      console.error("[Cloudinary Auth Error]: HTTP", cloudCode);
      return errorResponse(
        "Cloud image storage authentication failed. Please verify your Cloudinary credentials.",
        502
      );
    }
    if (cloudCode) {
      console.error("[Cloudinary Upload Error]: HTTP", cloudCode);
      return errorResponse(
        "Image upload to cloud storage failed. Please try again.",
        502
      );
    }
    return serverErrorResponse(error);
  }
}

/**
 * Deletes an uploaded image from Cloudinary by publicId.
 * @param {Request} request
 */
export async function DELETE(request) {
  try {
    await requireActiveAdmin(request);

    if (!isCloudinaryConfigured()) {
      return errorResponse(
        "Cloudinary storage service is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your environment.",
        503
      );
    }

    const { searchParams } = new URL(request.url);
    let publicId = searchParams.get("publicId");

    if (!publicId) {
      const body = await request.json().catch(() => null);
      if (body && typeof body.publicId === "string") {
        publicId = body.publicId;
      }
    }

    if (!publicId || typeof publicId !== "string" || !publicId.trim()) {
      return errorResponse("A valid publicId is required to delete an image", 400);
    }

    configureCloudinary();

    const destroyResult = await cloudinary.uploader.destroy(publicId.trim());

    if (destroyResult.result === "not found") {
      return errorResponse("Image not found on Cloudinary with the specified publicId", 404);
    }

    return successResponse(
      { publicId: publicId.trim(), result: destroyResult.result },
      "Image deleted successfully"
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    const cloudCode = error?.http_code || error?.error?.http_code;
    if (cloudCode === 401 || cloudCode === 403) {
      console.error("[Cloudinary Auth Error]: HTTP", cloudCode);
      return errorResponse(
        "Cloud image storage authentication failed. Please verify your Cloudinary credentials.",
        502
      );
    }
    if (cloudCode) {
      console.error("[Cloudinary Upload Error]: HTTP", cloudCode);
      return errorResponse(
        "Image upload to cloud storage failed. Please try again.",
        502
      );
    }
    return serverErrorResponse(error);
  }
}
