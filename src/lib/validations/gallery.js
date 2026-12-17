import { z } from "zod";
import { safeUrlOrPathSchema } from "./common.js";

export const galleryCreateSchema = z.object({
  imageUrl: safeUrlOrPathSchema.refine((v) => v.length > 0, "Image URL is required"),
  category: z.string().min(1, "Category is required").max(80).trim(),
  title: z.string().max(200).trim().optional().default(""),
  caption: z.string().max(1000).trim().optional().default(""),
  status: z.enum(["draft", "published"]).default("published"),
  event: z.string().max(200).trim().optional().default(""),
  publicId: z.string().max(300).trim().optional().default(""),
  format: z.string().max(30).trim().optional().default(""),
  width: z.coerce.number().optional(),
  height: z.coerce.number().optional(),
  bytes: z.coerce.number().optional(),
});

export const galleryUpdateSchema = galleryCreateSchema.partial();
