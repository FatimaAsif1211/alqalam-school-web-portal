import { NextResponse } from "next/server";

/**
 * Creates a standard success response.
 * @param {unknown} data
 * @param {string} [message="Operation successful"]
 * @param {number} [status=200]
 * @param {object} [meta]
 * @returns {NextResponse}
 */
export function successResponse(
  data,
  message = "Operation successful",
  status = 200,
  meta = undefined
) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      ...(meta ? { meta } : {}),
    },
    { status }
  );
}

/**
 * Creates a standard error response.
 * @param {string} message
 * @param {number} [status=400]
 * @param {Array<{ field?: string, message: string }> | string[]} [errors]
 * @returns {NextResponse}
 */
export function errorResponse(message, status = 400, errors = undefined) {
  return NextResponse.json(
    {
      success: false,
      message,
      ...(errors ? { errors } : {}),
    },
    { status }
  );
}

/**
 * Formats a Zod validation error into a 422 response.
 * @param {import("zod").ZodError} error
 * @returns {NextResponse}
 */
export function validationErrorResponse(error) {
  const formattedErrors = error.errors.map((err) => ({
    field: err.path.join("."),
    message: err.message,
  }));

  return NextResponse.json(
    {
      success: false,
      message: "Validation failed",
      errors: formattedErrors,
    },
    { status: 422 }
  );
}

/**
 * Handles unexpected server errors without leaking stack traces or internals.
 * @param {unknown} error
 * @returns {NextResponse}
 */
export function serverErrorResponse(error) {
  // Log internal error server-side for diagnostics, never leak to client
  console.error("[Internal Server Error]:", error);

  return NextResponse.json(
    {
      success: false,
      message: "An internal server error occurred. Please try again later.",
    },
    { status: 500 }
  );
}
