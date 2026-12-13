import mongoose from "mongoose";

/**
 * Validates whether a given string is a valid MongoDB ObjectId.
 * @param {string} id
 * @returns {boolean}
 */
export function isValidObjectId(id) {
  return (
    typeof id === "string" &&
    mongoose.Types.ObjectId.isValid(id) &&
    new mongoose.Types.ObjectId(id).toString() === id
  );
}

/**
 * Recursively strips keys starting with '$' or containing '.' to protect against NoSQL operator injection.
 * @param {any} input
 * @returns {any}
 */
export function sanitizeNoSqlInput(input) {
  if (input === null || typeof input !== "object") {
    return input;
  }

  if (Array.isArray(input)) {
    return input.map((item) => sanitizeNoSqlInput(item));
  }

  const cleanObject = {};
  for (const [key, value] of Object.entries(input)) {
    if (!key.startsWith("$") && !key.includes(".")) {
      cleanObject[key] = sanitizeNoSqlInput(value);
    }
  }

  return cleanObject;
}

/**
 * Escapes regex special characters to prevent ReDoS or unauthorized wildcard matching in search filters.
 * @param {string} text
 * @returns {string}
 */
export function escapeRegex(text) {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
}
