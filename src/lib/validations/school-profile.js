import { z } from "zod";
import { safeUrlOrPathSchema } from "./common.js";

export const schoolProfileUpdateSchema = z.object({
  name: z.string().min(1, "Name cannot be empty").max(150).trim().optional(),
  campus: z.string().min(1, "Campus cannot be empty").max(200).trim().optional(),
  introduction: z.string().max(2000).optional(),
  mission: z.string().max(2000).optional(),
  vision: z.string().max(2000).optional(),
  leadershipMessage: z.string().max(3000).optional(),
  timings: z.string().max(500).optional(),
  address: z.string().max(500).optional(),
  contact: z.string().max(200).optional(),
  phone: z.string().max(100).optional(),
  alternatePhone: z.string().max(100).optional(),
  email: z.string().email("Invalid email").or(z.literal("")).optional(),
  admissionsEmail: z.string().email("Invalid admissions email").or(z.literal("")).optional(),
  logo: safeUrlOrPathSchema.optional(),
  tagline: z.string().max(200).optional(),
  motto: z.string().max(200).optional(),
  affiliation: z.string().max(300).optional(),
  officeTimings: z.string().max(300).optional(),
  timingsSummer: z.string().max(300).optional(),
  timingsWinter: z.string().max(300).optional(),
  mapUrl: safeUrlOrPathSchema.optional(),
  mapEmbedUrl: safeUrlOrPathSchema.optional(),
});
