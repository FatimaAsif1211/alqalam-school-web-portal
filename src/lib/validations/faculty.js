import { z } from "zod";

export const facultyCreateSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  designation: z.string().trim().min(1, "Designation is required").default("Teacher"),
  subject: z.string().min(1, "Subject is required").trim(),
  qualification: z.string().optional().default(""),
  biography: z.string().optional().default(""),
  photograph: z.string().optional().default(""),
  userId: z.string().optional(),
});

export const facultyUpdateSchema = facultyCreateSchema.partial();
