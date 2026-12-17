import { z } from "zod";

/**
 * Validates that a URL or relative path is safe (allows empty, /path, http://, https://).
 * Blocks dangerous schemes like javascript: or data:.
 */
export const safeUrlOrPathSchema = z
  .string()
  .trim()
  .max(1000, "URL is too long")
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/") && !val.startsWith("//")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http/https URL or relative image path" }
  );
