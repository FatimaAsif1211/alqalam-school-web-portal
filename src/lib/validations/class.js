import { z } from "zod";

export const classCreateSchema = z.object({
  name: z.string().min(1, "Class name is required").trim(),
  description: z.string().min(1, "Description is required").trim(),
  eligibility: z.string().optional().default(""),
  status: z.enum(["draft", "published"]).default("published"),
});

export const classUpdateSchema = classCreateSchema.partial();
