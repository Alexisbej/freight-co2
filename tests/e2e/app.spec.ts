import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("compares modes and keeps the result in the URL", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Origin", { exact: true }).click();
  await page.getByRole("option", { name: /Paris/ }).click();
  await page.getByLabel("Destination", { exact: true }).click();
  await page.getByRole("option", { name: /Milan/ }).click();
  await page.getByLabel("Weight (tonnes)").fill("5");
  await page.getByRole("button", { name: "Compare modes" }).click();

  await expect(page).toHaveURL(/from=paris&to=milan&weight=5/);
  await expect(page.getByRole("heading", { name: /Ship by rail and save/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Rail \(electric freight\)/ })).toBeVisible();
});

test("shows field errors for an invalid query", async ({ page }) => {
  await page.goto("/?from=paris&to=paris&weight=0");
  await expect(page.getByText("Destination must differ from origin.")).toBeVisible();
  await expect(page.getByText("Enter a weight greater than 0.")).toBeVisible();
});

test("lane page is indexable: title, canonical and JSON-LD", async ({ page }) => {
  await page.goto("/lanes/paris-to-lyon");
  await expect(page).toHaveTitle(/Paris to Lyon freight CO₂/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/lanes\/paris-to-lyon$/);
  const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(jsonLd["@graph"].map((n: { "@type": string }) => n["@type"])).toEqual(["BreadcrumbList", "FAQPage"]);
});

test("unknown lane returns 404", async ({ page }) => {
  const res = await page.goto("/lanes/paris-to-atlantis");
  expect(res?.status()).toBe(404);
});

test("API try-it returns JSON", async ({ page }) => {
  await page.goto("/developers");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator("pre").first()).toContainText('"bestSavingVsRoadKg"');
});

test("API validates input", async ({ request }) => {
  const res = await request.get("/api/v1/emissions?from=paris&to=lyon&weight=abc");
  expect(res.status()).toBe(400);
  expect((await res.json()).error.fields.weight).toBeTruthy();
});

for (const path of ["/", "/?from=paris&to=lyon&weight=20", "/lanes", "/lanes/paris-to-lyon", "/developers"]) {
  test(`no WCAG A/AA violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

test("swaps origin and destination", async ({ page }) => {
  await page.goto("/?from=paris&to=lyon&weight=20");
  await page.getByRole("button", { name: "Swap origin and destination" }).click();
  await page.getByRole("button", { name: "Compare modes" }).click();
  await expect(page).toHaveURL(/from=lyon&to=paris/);
});
