import { z } from "zod";

export const admissionCreateSchema = z.object({
  title: z.string().max(200).trim().optional().default(""),
  procedure: z.string().min(1, "Procedure cannot be empty").max(3000).trim(),
  documents: z.string().min(1, "Documents cannot be empty").max(3000).trim(),
  schedule: z.string().min(1, "Schedule cannot be empty").max(2000).trim(),
  classesAvailable: z.string().max(1000).trim().optional().default(""),
  eligibility: z.string().max(2000).trim().optional().default(""),
  instructions: z.string().max(3000).trim().optional().default(""),
  session: z.string().max(120).trim().optional().default(""),
  statusNotice: z.string().max(300).trim().optional().default(""),
  officeHours: z.string().max(300).trim().optional().default(""),
  order: z.coerce.number().default(0),
});

export const admissionUpdateSchema = admissionCreateSchema.partial();
