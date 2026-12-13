import { z } from "zod";

export const galleryCreateSchema = z.object({
  imageUrl: z.string().min(1, "Image URL is required").trim(),
  category: z.string().min(1, "Category is required").trim(),
  title: z.string().optional().default(""),
  status: z.enum(["draft", "published"]).default("published"),
  event: z.string().optional().default(""),
});

export const galleryUpdateSchema = galleryCreateSchema.partial();
