import { z } from "zod";

export const eventCreateSchema = z.object({
  title: z.string().min(1, "Title is required").trim(),
  description: z.string().optional().default(""),
  date: z.coerce.date({ required_error: "Date is required" }),
  location: z.string().min(1, "Location is required").trim(),
  coverImage: z.string().optional().default(""),
  status: z.enum(["draft", "published"]).default("published"),
});

export const eventUpdateSchema = eventCreateSchema.partial();
