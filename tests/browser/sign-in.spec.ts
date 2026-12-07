import { expect, test as base } from "@playwright/test";
import { randomUUID } from "node:crypto";

import { query } from "../support/compose-db.mjs";

const phrase = "  Read the signed statement  ";
const test = base.extend<{ account: string }>({
  account: async ({ request }, runTest) => {
    const name = "Returning_" + randomUUID().slice(0, 8);
    expect((await request.post("/api/account/register", {
      headers: { Origin: "http://127.0.0.1:3000" }, data: { username: name, password: phrase },
    })).status()).toBe(201);
    try {
      await runTest(name);
    } finally {
      query(`DELETE FROM readback.login_failures WHERE username_key = '${name.toLowerCase()}'`);
    }
  },
});

test("a returning player can recover from a failed sign-in and open their profile by keyboard", async ({ page, account: name }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Sign in" }).click();
  const username = page.getByLabel("Username", { exact: true });
  const password = page.getByLabel("Password", { exact: true });
  const submit = page.getByRole("button", { name: "Sign in" });
  await expect(page.locator("form")).toHaveAttribute("method", "post");
  await username.fill(name);
  await page.keyboard.press("Tab");
  await expect(password).toBeFocused();
  expect(await password.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe("none");
  await password.fill("incorrect password here");
  await page.keyboard.press("Tab");
  await expect(submit).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("form").getByRole("alert")).toHaveText("Invalid username or password.");
  await expect(username).toHaveAccessibleDescription("Invalid username or password.");
  await expect(password).toHaveAccessibleDescription("Invalid username or password.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await username.fill(" " + name.toUpperCase() + " ");
  await password.fill(phrase);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByText(name, { exact: true })).toBeVisible();
});

test("blocked credentials display the retry message beside the reachable controls", async ({ page, account }) => {
  query(`INSERT INTO readback.login_failures (ip, username_key)
         SELECT '127.0.0.1', '${account.toLowerCase()}' FROM generate_series(1, 5)`);
  await page.goto("/sign-in");
  await page.getByLabel("Username", { exact: true }).fill(account);
  await page.getByLabel("Password", { exact: true }).fill(phrase);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText("Too many sign-in attempts. Please try again later.");
  await expect(page.getByLabel("Username", { exact: true })).toHaveAccessibleDescription(/try again later/);
  await expect(page.getByRole("button", { name: "Sign in" })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
