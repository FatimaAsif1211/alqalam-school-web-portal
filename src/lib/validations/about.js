import { z } from "zod";

export const aboutCreateSchema = z.object({
  title: z.string().optional().default(""),
  background: z.string().min(1, "Background cannot be empty").trim(),
  objectives: z.string().min(1, "Objectives cannot be empty").trim(),
  mission: z.string().optional().default(""),
  vision: z.string().optional().default(""),
  order: z.coerce.number().default(0),
});

export const aboutUpdateSchema = aboutCreateSchema.partial();
