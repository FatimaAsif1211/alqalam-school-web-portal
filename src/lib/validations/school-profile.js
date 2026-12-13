import { z } from "zod";

export const schoolProfileUpdateSchema = z.object({
  name: z.string().min(1, "Name cannot be empty").trim().optional(),
  campus: z.string().min(1, "Campus cannot be empty").trim().optional(),
  introduction: z.string().optional(),
  mission: z.string().optional(),
  vision: z.string().optional(),
  leadershipMessage: z.string().optional(),
  timings: z.string().optional(),
  address: z.string().optional(),
  contact: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").or(z.literal("")).optional(),
  logo: z.string().optional(),
});
