import { z } from "zod";

export const forgotPasswordSchema = z.object({
  email: z.string().email("A valid email address is required").max(160).trim().toLowerCase(),
});

export const completePasswordSetupSchema = z
  .object({
    token: z
      .string()
      .trim()
      .regex(/^[a-f0-9]{64}$/i, "Invalid verification token format"),
    purpose: z.enum(["initial_setup", "password_reset"]).optional(),
    newPassword: z
      .string()
      .min(12, "New password must be at least 12 characters long")
      .max(128, "New password is too long"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirmation do not match",
    path: ["confirmPassword"],
  });
