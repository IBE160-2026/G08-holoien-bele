import { randomUUID } from "node:crypto";
import { expect, test as base, type Page } from "@playwright/test";
import { query } from "./compose-db.mjs";
import { NORTH_QUAY_CASE } from "../../src/shared/progress";

export const viewPath = `/api/progress/${NORTH_QUAY_CASE}`;
export const test = base.extend<{ player: { username: string; password: string } }>({
  player: async ({ context, baseURL }, runTest) => {
    const username = "resume_" + randomUUID().slice(0, 8);
    const password = "Check the original file";
    const registration = await context.request.post("/api/account/register", {
      headers: { Origin: baseURL! }, data: { username, password },
    });
    expect(registration.status()).toBe(201);
    try { await runTest({ username, password }); }
    finally { query(`DELETE FROM readback.accounts WHERE username_key = '${username}'`); }
  },
});

export async function signIn(page: Page, player: { username: string; password: string }) {
  await page.getByLabel("Username", { exact: true }).fill(player.username);
  await page.getByLabel("Password", { exact: true }).fill(player.password);
  await page.getByRole("button", { name: "Sign in" }).press("Enter");
}

export async function openBriefing(page: Page) {
  await page.goto("/profile");
  await page.getByRole("button", { name: "Open case" }).click();
  await expect(page.getByRole("heading", { name: "Case briefing" })).toBeVisible();
  const response = await page.request.get(viewPath);
  expect(response.status()).toBe(200);
  return response.json();
}
