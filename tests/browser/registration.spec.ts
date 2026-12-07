import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { passwordHelp, usernameHelp } from "../../src/shared/registration";

test("register from the public entry with persistent guidance and keyboard-accessible field feedback", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Create account" }).click();
  await expect(page.locator("form")).toHaveAttribute("method", "post");
  const username = page.getByLabel("Username", { exact: true });
  const password = page.getByLabel("Password", { exact: true });
  const submit = page.getByRole("button", { name: "Create account" });
  await expect(username).toHaveAccessibleDescription(usernameHelp);
  await expect(password).toHaveAccessibleDescription(passwordHelp);
  await username.focus();
  await page.keyboard.press("Tab");
  await expect(password).toBeFocused();
  expect(await password.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe("none");
  await page.keyboard.press("Tab");
  await expect(submit).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(username).toBeFocused();
  await expect(username).toHaveAccessibleDescription(/Username must be 3-24/);
  await expect(password).toHaveAccessibleDescription(/Password must be between 15 and 128/);
  const name = "Reader_" + randomUUID().slice(0, 8);
  await username.fill(" " + name + " ");
  await password.fill("  reading a new case file  ");
  for (const help of [usernameHelp, passwordHelp]) await expect(page.getByText(help)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await submit.click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  await expect(page.getByText(name, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(name, { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.cookie.includes("readback_session"))).toBe(false);
});

test("server duplicate-name errors stay attached to the corrected form", async ({ page, request }) => {
  const name = "Name_" + randomUUID().slice(0, 8);
  const phrase = "A permitted evidence phrase";
  const created = await request.post("/api/account/register", {
    headers: { Origin: "http://127.0.0.1:3000" },
    data: { username: name, password: phrase },
  });
  expect(created.status()).toBe(201);
  await page.goto("/register");
  const username = page.getByLabel("Username", { exact: true });
  const password = page.getByLabel("Password", { exact: true });
  await username.fill(name.toLowerCase());
  await password.fill("🗂".repeat(129));
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(password).toHaveValue("🗂".repeat(129));
  await expect(password).toHaveAccessibleDescription(/Password must be between 15 and 128/);
  await password.fill(phrase);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(username).toBeFocused();
  await expect(username).toHaveAccessibleDescription(usernameHelp + " That username is already taken.");
  await expect(page.getByText(passwordHelp)).toBeVisible();
});
