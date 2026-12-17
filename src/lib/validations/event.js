import { z } from "zod";
import { safeUrlOrPathSchema } from "./common.js";

export const eventCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title cannot exceed 200 characters").trim(),
  description: z.string().max(5000, "Description is too long").optional().default(""),
  date: z.coerce.date({ required_error: "Date is required" }),
  location: z.string().max(200, "Location cannot exceed 200 characters").trim().optional().default(""),
  coverImage: safeUrlOrPathSchema.optional().default(""),
  status: z.enum(["draft", "published"]).default("published"),
});

export const eventUpdateSchema = eventCreateSchema.partial();
