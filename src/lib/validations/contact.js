import { z } from "zod";

export const contactCreateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(120, "Name is too long").trim(),
  email: z.string().email("A valid email address is required").max(160).trim().toLowerCase(),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .refine(
      (v) => !v || /^[0-9+\-\s()]{7,20}$/.test(v),
      "Please enter a valid phone number"
    )
    .optional()
    .default(""),
  subject: z.string().max(150).trim().optional().default("General Inquiry"),
  message: z
    .string()
    .min(5, "Message must be at least 5 characters")
    .max(3000, "Message cannot exceed 3000 characters")
    .trim(),
});

export const contactStatusUpdateSchema = z.object({
  isRead: z.boolean(),
});
