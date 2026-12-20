import { loginSchema } from "@/lib/validations/auth";
import { contactCreateSchema } from "@/lib/validations/contact";
import { eventCreateSchema } from "@/lib/validations/event";
import { facultyCreateSchema } from "@/lib/validations/faculty";
import {
  forgotPasswordSchema,
  completePasswordSetupSchema,
} from "@/lib/validations/password-recovery";

describe("Validation Schemas", () => {
  describe("loginSchema", () => {
    it("accepts and normalizes valid administrator email and password", () => {
      const result = loginSchema.safeParse({
        email: "Admin@AlQalam.EDU",
        password: "ValidPassword123",
      });
      expect(result.success).toBe(true);
      expect(result.data.email).toBe("admin@alqalam.edu");
    });

    it("rejects invalid email format or missing password", () => {
      expect(loginSchema.safeParse({ email: "not-an-email", password: "abc" }).success).toBe(false);
      expect(loginSchema.safeParse({ email: "admin@alqalam.edu", password: "" }).success).toBe(false);
    });
  });

  describe("contactCreateSchema", () => {
    it("validates a complete general contact inquiry", () => {
      const res = contactCreateSchema.safeParse({
        name: "Tariq Mehmood",
        email: "TARIQ@example.com",
        phone: "0300-1234567",
        subject: "Campus Visit Inquiry",
        message: "I would like to visit the Arifwala campus.",
      });
      expect(res.success).toBe(true);
      expect(res.data.email).toBe("tariq@example.com");
    });

    it("rejects invalid email, short message, and malformed phone", () => {
      const res = contactCreateSchema.safeParse({
        name: "A",
        email: "invalid",
        phone: "abc@@@",
        message: "Hi",
      });
      expect(res.success).toBe(false);
      const fields = res.error.issues.map((i) => i.path[0]);
      expect(fields).toEqual(expect.arrayContaining(["name", "email", "phone", "message"]));
    });
  });

  describe("eventCreateSchema & facultyCreateSchema", () => {
    it("rejects unsafe javascript: URLs in event coverImage", () => {
      const res = eventCreateSchema.safeParse({
        title: "Annual Sports Day",
        date: "2026-12-25",
        coverImage: "javascript:alert(1)",
      });
      expect(res.success).toBe(false);
    });

    it("validates faculty member with required fields", () => {
      const res = facultyCreateSchema.safeParse({
        name: "Ayesha Khan",
        designation: "Senior Teacher",
        subject: "Mathematics",
        photograph: "/images/gallery-faculty.jpg",
      });
      expect(res.success).toBe(true);
    });
  });

  describe("password-recovery schemas", () => {
    it("validates forgotPasswordSchema and enforces password match & length", () => {
      expect(forgotPasswordSchema.safeParse({ email: "admin@alqalam.edu" }).success).toBe(true);
      expect(forgotPasswordSchema.safeParse({ email: "bad" }).success).toBe(false);

      const mismatch = completePasswordSetupSchema.safeParse({
        token: "a".repeat(64),
        purpose: "initial_setup",
        newPassword: "StrongPassword123!",
        confirmPassword: "DifferentPassword123!",
      });
      expect(mismatch.success).toBe(false);

      const valid = completePasswordSetupSchema.safeParse({
        token: "a".repeat(64),
        purpose: "password_reset",
        newPassword: "StrongPassword123!",
        confirmPassword: "StrongPassword123!",
      });
      expect(valid.success).toBe(true);
    });
  });
});
