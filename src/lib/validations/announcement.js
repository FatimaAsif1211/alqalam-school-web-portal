import { z } from "zod";

export const announcementCreateSchema = z.object({
  title: z.string().min(1, "Title is required").trim(),
  description: z.string().min(1, "Description is required").trim(),
  status: z.enum(["draft", "published"]).default("draft"),
  image: z.string().optional().default(""),
  publishDate: z.coerce.date().optional(),
});

export const announcementUpdateSchema = announcementCreateSchema.partial();
