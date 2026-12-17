import { z } from "zod";

export const classCreateSchema = z.object({
  name: z.string().min(1, "Class name is required").max(150).trim(),
  description: z.string().min(1, "Description is required").max(2000).trim(),
  eligibility: z.string().max(500).trim().optional().default(""),
  grades: z.string().max(200).trim().optional().default(""),
  ageGroup: z.string().max(100).trim().optional().default(""),
  subjects: z.array(z.string().trim().max(120)).optional().default([]),
  status: z.enum(["draft", "published"]).default("published"),
});

export const classUpdateSchema = classCreateSchema.partial();
