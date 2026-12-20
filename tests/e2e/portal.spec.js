import { test, expect } from "@playwright/test";
import bcrypt from "bcryptjs";
import { connectTestDb, disconnectTestDb } from "../helpers/testDb.js";

test.describe.serial("Al-Qalam School Portal E2E Workflows", () => {
  let db;
  let testAdminId;
  const adminEmail = `pw_admin_${Date.now()}@alqalam.test`;
  const adminPassword = "PlaywrightAdminPass123!";
  const eventTitle = `[PW_TEST] Science Fair ${Date.now()}`;
  const contactEmail = `pw_parent_${Date.now()}@example.com`;

  test.beforeAll(async () => {
    db = await connectTestDb();
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    const res = await db.collection("users").insertOne({
      name: "Playwright Test Admin",
      email: adminEmail,
      passwordHash,
      role: "admin",
      mustChangePassword: false,
      tokenVersion: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    testAdminId = res.insertedId;
  });

  test.afterAll(async () => {
    if (db) {
      await db.collection("users").deleteOne({ _id: testAdminId });
      await db.collection("events").deleteMany({ title: eventTitle });
      await db.collection("contactmessages").deleteMany({ email: contactEmail });
      await db.collection("auditlogs").deleteMany({ adminId: testAdminId });
    }
    await disconnectTestDb();
  });

  test("1. Unauthenticated /admin redirects to /admin/login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("heading", { name: "Administrator Portal" })).toBeVisible();
  });

  test("2. Admin login failure shows error alert, valid login opens dashboard", async ({ page }) => {
    await page.goto("/admin/login");

    // Invalid credentials
    await page.fill("#admin-email", adminEmail);
    await page.fill("#admin-password", "WrongPassword123!");
    await page.click('button[type="submit"]');
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)')
    ).toContainText(/Invalid email or password/i, { timeout: 15000 });

    // Valid credentials
    await page.fill("#admin-password", adminPassword);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.locator(".stat-widget")).toHaveCount(6);
    await page.screenshot({ path: "test-results/screenshots/admin-dashboard.png", fullPage: true });
  });

  test("3. Admin Events CRUD workflow (create -> publish -> public verify -> delete)", async ({ page }) => {
    await page.goto("/admin/login");
    await page.fill("#admin-email", adminEmail);
    await page.fill("#admin-password", adminPassword);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.locator(".stat-widget")).toHaveCount(6);

    await page.locator('.admin-sidebar a[href="/admin/events"]').click();
    await expect(page).toHaveURL(/\/admin\/events$/);
    await page.getByRole("button", { name: /Add New Event/i }).click();

    const modal = page.locator(".modal-card");
    await modal.locator("label:has-text('Event Title') + input").fill(eventTitle);
    await modal.locator('input[placeholder="e.g. Main Campus Hall"]').fill("Arifwala Auditorium");
    await modal.locator("textarea").fill("Playwright E2E verification event.");
    await modal.getByRole("button", { name: /Save Event/i }).click();

    const row = page.locator("tr", { hasText: eventTitle });
    await expect(row).toBeVisible();
    await row.getByRole("button", { name: /^Publish$/i }).click();
    await expect(row).toContainText(/published/i);

    // Verify published event appears on public /events page
    await page.goto("/events");
    await expect(page.getByText(eventTitle)).toBeVisible();
    await page.screenshot({ path: "test-results/screenshots/events-published.png", fullPage: true });

    // Clean up via Admin Delete
    await page.goto("/admin/events");
    page.once("dialog", (dialog) => dialog.accept());
    await page.locator("tr", { hasText: eventTitle }).getByRole("button", { name: /^Delete$/i }).click();
    await expect(page.locator("tr", { hasText: eventTitle })).toHaveCount(0);
  });

  test("4. Public Contact Form validation and successful submission", async ({ page }) => {
    await page.goto("/contact");

    // Empty submit triggers inline validation errors
    await page.getByRole("button", { name: /Send General Message/i }).click();
    await expect(page.locator(".form-error-msg").first()).toBeVisible();

    // Valid submission
    await page.fill("#contact-name", "Playwright Parent");
    await page.fill("#contact-email", contactEmail);
    await page.fill("#contact-phone", "0300-1234567");
    await page.selectOption("#contact-subject", "General Inquiry");
    await page.fill("#contact-message", "Automated Playwright inquiry for campus timings.");
    await page.getByRole("button", { name: /Send General Message/i }).click();

    await expect(page.getByText("Message Sent Successfully!")).toBeVisible();
    await page.screenshot({ path: "test-results/screenshots/contact-success.png", fullPage: true });
  });
});
