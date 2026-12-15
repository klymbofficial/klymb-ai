import { test, expect } from "@playwright/test";

for (const path of ["/join", "/webinar", "/internship"]) {
  test(`${path}: typing and pasting cannot leave letters in a phone field`, async ({ page }) => {
    await page.goto(path);
    const phone = page.locator('input[type="tel"]').first();
    await expect(phone).toBeVisible();
    await expect(phone).toHaveAttribute("inputmode", "tel");

    await phone.pressSequentially("98765abc43210");
    await expect(phone).toHaveValue("9876543210");

    // fill replaces the whole value and fires input, covering a pasted value.
    await phone.fill("+91 98765abc43210");
    await expect(phone).toHaveValue("+91 9876543210");
    await phone.fill("letters");
    await expect(phone).toHaveValue("");
    await phone.fill("98765 43210");
    await expect(phone).toHaveValue("98765 43210");
  });
}

test("Claude's public page promises 30 days and shows 30 day slots", async ({ page }) => {
  await page.goto("/challenges/claude");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("30 days");
  await expect(page).toHaveTitle(/30-day challenge/);
  await expect(page.locator("body")).not.toContainText(/60[ -]day|sixty days/i);
  await expect(page.locator(".kc-sq")).toHaveCount(30);
  await expect(page.locator(".kc-sq--locked")).toHaveCount(20);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /30 days/);
});

test("the challenge listing and course catalog agree with Claude's duration", async ({ page }) => {
  await page.goto("/challenges");
  await expect(page.getByRole("heading", { level: 1 })).not.toContainText(/sixty|60/i);
  await expect(page).not.toHaveTitle(/60-day challenges/);
  const claude = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Claude AI Bootcamp for Engineers" }) });
  await expect(claude).toContainText("30-day challenge");
  await expect(claude).not.toContainText("60-day");
  await page.goto("/courses");
  await expect(page.getByRole("heading", { name: "Claude AI Bootcamp for Engineers" })).toBeVisible();
  await expect(page.locator("svg text").filter({ hasText: /DAY \d+ OF 30/ })).toHaveCount(1);
  await expect(page.locator("svg text").filter({ hasText: /DAY \d+ OF 60/ })).toHaveCount(0);
});

test("the webinar footer does not advertise a 60-day Claude bootcamp", async ({ page }) => {
  await page.goto("/webinar");
  await expect(page.locator("body")).not.toContainText(/Claude[^\n]*60 days/i);
});
