import { safeUrlOrPathSchema } from "@/lib/validations/common";
import { aboutCreateSchema, aboutUpdateSchema } from "@/lib/validations/about";
import { admissionCreateSchema, admissionUpdateSchema } from "@/lib/validations/admission";
import { announcementCreateSchema, announcementUpdateSchema } from "@/lib/validations/announcement";
import { changePasswordSchema } from "@/lib/validations/change-password";
import { classCreateSchema, classUpdateSchema } from "@/lib/validations/class";
import { galleryCreateSchema, galleryUpdateSchema } from "@/lib/validations/gallery";
import { schoolProfileUpdateSchema } from "@/lib/validations/school-profile";
import { eventCreateSchema, eventUpdateSchema } from "@/lib/validations/event";
import { facultyCreateSchema, facultyUpdateSchema } from "@/lib/validations/faculty";
import { contactCreateSchema, contactStatusUpdateSchema } from "@/lib/validations/contact";

describe("safeUrlOrPathSchema (XSS / unsafe scheme guard)", () => {
  it.each([
    ["empty string", ""],
    ["relative path", "/images/hero.jpg"],
    ["http URL", "http://example.com/a.png"],
    ["https URL", "https://res.cloudinary.com/demo/image/upload/a.jpg"],
  ])("accepts %s", (_label, value) => {
    expect(safeUrlOrPathSchema.safeParse(value).success).toBe(true);
  });

  it.each([
    ["javascript: scheme", "javascript:alert(1)"],
    ["data: scheme", "data:text/html;base64,PHNjcmlwdD4="],
    ["protocol-relative URL", "//evil.com/x.png"],
    ["plain text", "not a url"],
    ["ftp scheme", "ftp://example.com/file"],
  ])("rejects %s", (_label, value) => {
    expect(safeUrlOrPathSchema.safeParse(value).success).toBe(false);
  });

  it("rejects URLs longer than 1000 characters", () => {
    expect(safeUrlOrPathSchema.safeParse("/" + "a".repeat(1000)).success).toBe(false);
  });

  it("trims surrounding whitespace before validating", () => {
    const res = safeUrlOrPathSchema.safeParse("  /images/a.jpg  ");
    expect(res.success).toBe(true);
    expect(res.data).toBe("/images/a.jpg");
  });
});

describe("aboutCreateSchema / aboutUpdateSchema", () => {
  it("requires background and objectives, applies defaults, coerces order", () => {
    const res = aboutCreateSchema.safeParse({
      background: "  Founded in 1998  ",
      objectives: "Quality education",
      order: "3",
    });
    expect(res.success).toBe(true);
    expect(res.data).toMatchObject({
      background: "Founded in 1998",
      title: "",
      mission: "",
      vision: "",
      order: 3,
    });
  });

  it("rejects empty background / objectives", () => {
    const res = aboutCreateSchema.safeParse({ background: "", objectives: "" });
    expect(res.success).toBe(false);
    expect(res.error.issues.map((i) => i.path[0])).toEqual(
      expect.arrayContaining(["background", "objectives"])
    );
  });

  it("allows partial updates", () => {
    expect(aboutUpdateSchema.safeParse({ mission: "New mission" }).success).toBe(true);
    expect(aboutUpdateSchema.safeParse({}).success).toBe(true);
  });
});

describe("admissionCreateSchema / admissionUpdateSchema", () => {
  const valid = {
    procedure: "Submit form",
    documents: "B-Form, photos",
    schedule: "April - May",
  };

  it("accepts the minimal required admission information", () => {
    const res = admissionCreateSchema.safeParse(valid);
    expect(res.success).toBe(true);
    expect(res.data.officeHours).toBe("");
    expect(res.data.order).toBe(0);
  });

  it("rejects missing required fields and over-long procedure", () => {
    expect(admissionCreateSchema.safeParse({}).success).toBe(false);
    expect(
      admissionCreateSchema.safeParse({ ...valid, procedure: "x".repeat(3001) }).success
    ).toBe(false);
  });

  it("accepts partial updates", () => {
    expect(admissionUpdateSchema.safeParse({ officeHours: "9-1" }).success).toBe(true);
  });
});

describe("announcementCreateSchema / announcementUpdateSchema", () => {
  it("defaults status to draft and category to General", () => {
    const res = announcementCreateSchema.safeParse({
      title: "Winter Break",
      description: "School closed from 25 Dec.",
    });
    expect(res.success).toBe(true);
    expect(res.data.status).toBe("draft");
    expect(res.data.category).toBe("General");
  });

  it("coerces publishDate strings to Date objects", () => {
    const res = announcementCreateSchema.safeParse({
      title: "T",
      description: "D",
      publishDate: "2026-12-25",
    });
    expect(res.data.publishDate).toBeInstanceOf(Date);
  });

  it("rejects invalid status, empty title and unsafe image URL", () => {
    expect(
      announcementCreateSchema.safeParse({ title: "T", description: "D", status: "archived" }).success
    ).toBe(false);
    expect(announcementCreateSchema.safeParse({ title: "", description: "D" }).success).toBe(false);
    expect(
      announcementCreateSchema.safeParse({ title: "T", description: "D", image: "javascript:x" }).success
    ).toBe(false);
  });

  it("rejects a 201-character title", () => {
    expect(
      announcementCreateSchema.safeParse({ title: "a".repeat(201), description: "D" }).success
    ).toBe(false);
  });

  it("allows partial update", () => {
    expect(announcementUpdateSchema.safeParse({ status: "published" }).success).toBe(true);
  });
});

describe("changePasswordSchema", () => {
  const base = { currentPassword: "OldPassword123!", newPassword: "BrandNewPassword123!" };

  it("accepts a 12+ char password with matching confirmation", () => {
    expect(
      changePasswordSchema.safeParse({ ...base, confirmPassword: base.newPassword }).success
    ).toBe(true);
  });

  it("accepts a missing confirmation (optional field)", () => {
    expect(changePasswordSchema.safeParse(base).success).toBe(true);
  });

  it("rejects a password shorter than 12 characters", () => {
    const res = changePasswordSchema.safeParse({ ...base, newPassword: "Short1!" });
    expect(res.success).toBe(false);
    expect(res.error.issues[0].message).toMatch(/at least 12/);
  });

  it("rejects mismatching confirmation and reports it on confirmPassword", () => {
    const res = changePasswordSchema.safeParse({ ...base, confirmPassword: "Different123456!" });
    expect(res.success).toBe(false);
    expect(res.error.issues[0].path).toEqual(["confirmPassword"]);
  });

  it("rejects a missing current password", () => {
    expect(
      changePasswordSchema.safeParse({ currentPassword: "", newPassword: base.newPassword }).success
    ).toBe(false);
  });
});

describe("classCreateSchema / classUpdateSchema", () => {
  it("defaults status to published and subjects to []", () => {
    const res = classCreateSchema.safeParse({ name: "Grade 5", description: "Primary section" });
    expect(res.success).toBe(true);
    expect(res.data.status).toBe("published");
    expect(res.data.subjects).toEqual([]);
  });

  it("trims subjects and rejects missing name/description", () => {
    const ok = classCreateSchema.safeParse({
      name: "Grade 6",
      description: "Middle",
      subjects: ["  Math ", "Science"],
    });
    expect(ok.data.subjects).toEqual(["Math", "Science"]);
    expect(classCreateSchema.safeParse({ name: "", description: "" }).success).toBe(false);
  });

  it("allows partial update", () => {
    expect(classUpdateSchema.safeParse({ status: "draft" }).success).toBe(true);
  });
});

describe("galleryCreateSchema / galleryUpdateSchema", () => {
  it("requires a non-empty safe imageUrl and a category", () => {
    expect(
      galleryCreateSchema.safeParse({ imageUrl: "/images/a.jpg", category: "Sports" }).success
    ).toBe(true);
    expect(galleryCreateSchema.safeParse({ imageUrl: "", category: "Sports" }).success).toBe(false);
    expect(
      galleryCreateSchema.safeParse({ imageUrl: "javascript:alert(1)", category: "Sports" }).success
    ).toBe(false);
    expect(galleryCreateSchema.safeParse({ imageUrl: "/a.jpg", category: "" }).success).toBe(false);
  });

  it("coerces numeric metadata strings", () => {
    const res = galleryCreateSchema.safeParse({
      imageUrl: "/a.jpg",
      category: "Events",
      width: "800",
      height: "600",
      bytes: "12345",
    });
    expect(res.data).toMatchObject({ width: 800, height: 600, bytes: 12345, status: "published" });
  });

  it("allows partial update", () => {
    expect(galleryUpdateSchema.safeParse({ caption: "New caption" }).success).toBe(true);
  });
});

describe("schoolProfileUpdateSchema", () => {
  it("accepts a partial profile update and empty-string emails", () => {
    expect(schoolProfileUpdateSchema.safeParse({ name: "Al-Qalam", email: "" }).success).toBe(true);
    expect(schoolProfileUpdateSchema.safeParse({}).success).toBe(true);
  });

  it("rejects invalid email, empty name and unsafe map URL", () => {
    expect(schoolProfileUpdateSchema.safeParse({ email: "bad" }).success).toBe(false);
    expect(schoolProfileUpdateSchema.safeParse({ admissionsEmail: "bad" }).success).toBe(false);
    expect(schoolProfileUpdateSchema.safeParse({ name: "" }).success).toBe(false);
    expect(schoolProfileUpdateSchema.safeParse({ mapUrl: "javascript:1" }).success).toBe(false);
  });
});

describe("eventCreateSchema / eventUpdateSchema (edge cases)", () => {
  it("coerces the date string and defaults status to published", () => {
    const res = eventCreateSchema.safeParse({ title: "Sports Day", date: "2026-12-25" });
    expect(res.success).toBe(true);
    expect(res.data.date).toBeInstanceOf(Date);
    expect(res.data.status).toBe("published");
  });

  it("rejects a missing/invalid date and an over-long title", () => {
    expect(eventCreateSchema.safeParse({ title: "Sports Day" }).success).toBe(false);
    expect(eventCreateSchema.safeParse({ title: "Sports Day", date: "not-a-date" }).success).toBe(false);
    expect(
      eventCreateSchema.safeParse({ title: "a".repeat(201), date: "2026-12-25" }).success
    ).toBe(false);
  });

  it("allows a partial update with only a location", () => {
    expect(eventUpdateSchema.safeParse({ location: "Main Hall" }).success).toBe(true);
  });
});

describe("facultyCreateSchema / facultyUpdateSchema (edge cases)", () => {
  it("defaults designation to Teacher and accepts an empty email", () => {
    const res = facultyCreateSchema.safeParse({ name: "Ali", subject: "Physics", email: "" });
    expect(res.success).toBe(true);
    expect(res.data.designation).toBe("Teacher");
  });

  it("rejects an invalid email and a missing subject", () => {
    expect(
      facultyCreateSchema.safeParse({ name: "Ali", subject: "Physics", email: "bad" }).success
    ).toBe(false);
    expect(facultyCreateSchema.safeParse({ name: "Ali" }).success).toBe(false);
  });

  it("allows a partial update", () => {
    expect(facultyUpdateSchema.safeParse({ qualification: "M.Sc" }).success).toBe(true);
  });
});

describe("contactCreateSchema / contactStatusUpdateSchema (edge cases)", () => {
  const base = { name: "Sara Khan", email: "sara@example.com", message: "Hello, need details." };

  it("defaults subject and phone, lowercases the email", () => {
    const res = contactCreateSchema.safeParse({ ...base, email: "SARA@Example.COM" });
    expect(res.data.subject).toBe("General Inquiry");
    expect(res.data.phone).toBe("");
    expect(res.data.email).toBe("sara@example.com");
  });

  it("enforces message length boundaries (5..3000)", () => {
    expect(contactCreateSchema.safeParse({ ...base, message: "1234" }).success).toBe(false);
    expect(contactCreateSchema.safeParse({ ...base, message: "12345" }).success).toBe(true);
    expect(contactCreateSchema.safeParse({ ...base, message: "x".repeat(3000) }).success).toBe(true);
    expect(contactCreateSchema.safeParse({ ...base, message: "x".repeat(3001) }).success).toBe(false);
  });

  it("validates phone numbers", () => {
    expect(contactCreateSchema.safeParse({ ...base, phone: "+92 300 1234567" }).success).toBe(true);
    expect(contactCreateSchema.safeParse({ ...base, phone: "12" }).success).toBe(false);
  });

  it("requires isRead to be a boolean in the status update schema", () => {
    expect(contactStatusUpdateSchema.safeParse({ isRead: true }).success).toBe(true);
    expect(contactStatusUpdateSchema.safeParse({ isRead: "yes" }).success).toBe(false);
  });
});
