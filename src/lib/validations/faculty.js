import { z } from "zod";
import { safeUrlOrPathSchema } from "./common.js";

export const facultyCreateSchema = z.object({
  name: z.string().min(1, "Name is required").max(150).trim(),
  designation: z.string().trim().min(1, "Designation is required").max(150).default("Teacher"),
  subject: z.string().min(1, "Subject is required").max(150).trim(),
  department: z.string().max(150).trim().optional().default(""),
  qualification: z.string().max(200).trim().optional().default(""),
  experience: z.string().max(100).trim().optional().default(""),
  biography: z.string().max(2000).trim().optional().default(""),
  photograph: safeUrlOrPathSchema.optional().default(""),
  email: z.string().email("Invalid email").or(z.literal("")).optional().default(""),
  userId: z.string().optional(),
});

export const facultyUpdateSchema = facultyCreateSchema.partial();
