import { test, expect } from "@playwright/test";

/**
 * E2E tests with API MOCKING (Playwright network interception).
 *
 * Every /api/* call the pages make is intercepted with page.route() and answered
 * with a fixed response, so these tests need no database and can simulate states
 * that are hard to reproduce for real (server errors, empty lists, slow failures)
 * and assert on the exact request the browser sends.
 */

const json = (status, body) => ({
  status,
  contentType: "application/json",
  body: JSON.stringify(body),
});

const mockProfile = {
  success: true,
  message: "ok",
  data: {
    name: "Mock Grammar School",
    campus: "Mock Campus",
    tagline: "Mocked tagline",
    phone: "0300-0000000",
    email: "mock@school.test",
    address: "1 Mock Road",
    timings: "8:00 AM - 2:00 PM",
  },
};

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

const mockEvents = {
  success: true,
  message: "ok",
  data: [
    {
      _id: "evt-1",
      title: "Mocked Science Fair",
      description: "A fully mocked event.",
      location: "Mock Hall",
      date: futureDate,
      status: "published",
    },
  ],
  meta: { total: 1, page: 1, limit: 50, totalPages: 1 },
};

test.describe("Mocked-API E2E: public events page", () => {
  test.beforeEach(async ({ page }) => {
    // Header/Footer load the school profile on every page.
    await page.route(/\/api\/public\/profile/, (route) => route.fulfill(json(200, mockProfile)));
  });

  test("renders events returned by the mocked API and filters them client-side", async ({ page }) => {
    await page.route(/\/api\/public\/events/, (route) => route.fulfill(json(200, mockEvents)));

    await page.goto("/events");
    await expect(page.getByText("Mocked Science Fair")).toBeVisible();
    await expect(page.getByText("Mock Hall")).toBeVisible();

    await page.getByPlaceholder("Search events...").fill("zzz-no-match");
    await expect(page.getByText("No published events found.")).toBeVisible();
    await expect(page.getByText("Mocked Science Fair")).toHaveCount(0);
  });

  test("sends type=upcoming to the API when the Upcoming tab is chosen", async ({ page }) => {
    await page.route(/\/api\/public\/events/, (route) => route.fulfill(json(200, mockEvents)));
    await page.goto("/events");
    await expect(page.getByText("Mocked Science Fair")).toBeVisible();

    const requestPromise = page.waitForRequest((req) => req.url().includes("/api/public/events") && req.url().includes("type=upcoming"));
    await page.getByRole("button", { name: "Upcoming" }).click();
    const request = await requestPromise;
    expect(request.method()).toBe("GET");
  });

  test("shows the empty state when the API returns no events", async ({ page }) => {
    await page.route(/\/api\/public\/events/, (route) =>
      route.fulfill(json(200, { success: true, message: "ok", data: [], meta: { total: 0, page: 1, limit: 50, totalPages: 1 } }))
    );
    await page.goto("/events");
    await expect(page.getByText("No published events found.")).toBeVisible();
  });

  test("shows the server error message when the API fails (500)", async ({ page }) => {
    await page.route(/\/api\/public\/events/, (route) =>
      route.fulfill(json(500, { success: false, message: "Mocked server failure" }))
    );
    await page.goto("/events");
    await expect(page.getByText("Mocked server failure")).toBeVisible();
  });
});

test.describe("Mocked-API E2E: contact form", () => {
  const fillForm = async (page) => {
    await page.fill("#contact-name", "Mock Parent");
    await page.fill("#contact-email", "mock.parent@example.com");
    await page.fill("#contact-phone", "0300-1234567");
    await page.selectOption("#contact-subject", "General Inquiry");
    await page.fill("#contact-message", "Message sent through a mocked API.");
  };

  test.beforeEach(async ({ page }) => {
    await page.route(/\/api\/public\/profile/, (route) => route.fulfill(json(200, mockProfile)));
  });

  test("submits the expected payload and shows the success dialog (201 mocked)", async ({ page }) => {
    let payload = null;
    await page.route(/\/api\/public\/contact/, async (route) => {
      payload = route.request().postDataJSON();
      await route.fulfill(json(201, { success: true, message: "received", data: { id: "msg-1" } }));
    });

    await page.goto("/contact");
    await fillForm(page);
    await page.getByRole("button", { name: /Send General Message/i }).click();

    await expect(page.getByText("Message Sent Successfully!")).toBeVisible();
    expect(payload).toMatchObject({
      name: "Mock Parent",
      email: "mock.parent@example.com",
      subject: "General Inquiry",
    });
  });

  test("shows the error and keeps the typed values when the API is down (503 mocked)", async ({ page }) => {
    await page.route(/\/api\/public\/contact/, (route) =>
      route.fulfill(json(503, { success: false, message: "Service temporarily unavailable" }))
    );

    await page.goto("/contact");
    await fillForm(page);
    await page.getByRole("button", { name: /Send General Message/i }).click();

    await expect(page.locator('[role="alert"]:not(#__next-route-announcer__)')).toContainText(
      "Service temporarily unavailable"
    );
    await expect(page.locator("#contact-name")).toHaveValue("Mock Parent");
    await expect(page.locator("#contact-email")).toHaveValue("mock.parent@example.com");
    await expect(page.getByText("Message Sent Successfully!")).toHaveCount(0);
  });

  test("shows the rate-limit message when the API answers 429", async ({ page }) => {
    await page.route(/\/api\/public\/contact/, (route) =>
      route.fulfill(json(429, { success: false, message: "Too many contact submissions from your IP. Please try again later." }))
    );

    await page.goto("/contact");
    await fillForm(page);
    await page.getByRole("button", { name: /Send General Message/i }).click();

    await expect(page.locator('[role="alert"]:not(#__next-route-announcer__)')).toContainText(/Too many contact submissions/);
  });
});