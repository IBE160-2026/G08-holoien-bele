import { test, expect } from "@playwright/test";

test("the ready application serves a readable public case introduction", async ({ page, request }) => {
  const readiness = await request.get("/api/ready");
  expect(readiness.ok()).toBeTruthy();
  expect(await readiness.json()).toEqual({ ready: true });
  await page.goto("/");
  await expect(page.getByText("Readback", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The North Quay File" })).toBeVisible();
  await expect(page.getByText(/Three people are at the station/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  const skipBox = await skip.boundingBox();
  const brandBox = await page.getByText("Readback", { exact: true }).boundingBox();
  if (!skipBox || !brandBox) throw new Error("Missing skip link or masthead");
  expect(skipBox.y + skipBox.height).toBeLessThanOrEqual(brandBox.y);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});
