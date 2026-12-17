import { z } from "zod";
import { safeUrlOrPathSchema } from "./common.js";

export const announcementCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title cannot exceed 200 characters").trim(),
  description: z.string().min(1, "Description is required").max(5000, "Description is too long").trim(),
  category: z.string().max(80).trim().optional().default("General"),
  status: z.enum(["draft", "published"]).default("draft"),
  image: safeUrlOrPathSchema.optional().default(""),
  publishDate: z.coerce.date().optional(),
});

export const announcementUpdateSchema = announcementCreateSchema.partial();
