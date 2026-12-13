import { z } from "zod";

export const contactCreateSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  email: z.string().email("A valid email address is required").trim().toLowerCase(),
  phone: z.string().optional().default(""),
  subject: z.string().optional().default("General Inquiry"),
  message: z.string().min(1, "Message is required").trim(),
});

export const contactStatusUpdateSchema = z.object({
  isRead: z.boolean(),
});
