import { extractBearerToken, revokeToken } from "@/lib/auth";
import { successResponse } from "@/lib/api-response";

/**
 * Discards admin session / logout.
 * Revokes the provided Bearer token so it can no longer be used on protected endpoints.
 * @param {Request} request
 */
export async function POST(request) {
  const token = extractBearerToken(request);
  if (token) {
    revokeToken(token);
  }

  return successResponse(
    { loggedOut: true },
    "Logged out successfully. Your access token has been revoked."
  );
}
