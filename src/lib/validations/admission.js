import { z } from "zod";

export const admissionCreateSchema = z.object({
  title: z.string().optional().default(""),
  procedure: z.string().min(1, "Procedure cannot be empty").trim(),
  documents: z.string().min(1, "Documents cannot be empty").trim(),
  schedule: z.string().min(1, "Schedule cannot be empty").trim(),
  classesAvailable: z.string().optional().default(""),
  eligibility: z.string().optional().default(""),
  instructions: z.string().optional().default(""),
  order: z.coerce.number().default(0),
});

export const admissionUpdateSchema = admissionCreateSchema.partial();
