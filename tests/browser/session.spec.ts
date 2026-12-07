import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { sessionFixture } from "../support/session-clock.mjs";
import { query } from "../support/compose-db.mjs";

const origin = "http://127.0.0.1:3000";
const password = "Read the dispatch record";
const expiry = "Your session has expired. Sign in to continue. Your saved progress is safe.";

test("an expired form goes through sign-in without replaying its protected action", async ({ page, context }) => {
  const username = "restore_" + randomUUID().slice(0, 8);
  try {
    expect((await context.request.post("/api/account/register", {
      headers: { Origin: origin }, data: { username, password },
    })).status()).toBe(201);
    const session = (await context.cookies()).find(c => c.name === "readback_session")!;
    await page.goto("/");
    await page.getByRole("button", { name: "Open profile" }).click();
    await expect(page.getByText(username, { exact: true })).toBeVisible();

    const fixture = sessionFixture(session.value);
    fixture.age(75, 30);
    const before = fixture.clock();
    let attempts = 0;
    page.on("request", request => {
      if (request.method() === "POST" && request.url() === origin + "/api/account/sign-out") attempts++;
    });
    await page.getByRole("button", { name: "Sign out" }).press("Enter");
    await expect(page.getByRole("status")).toHaveText(expiry);
    expect(fixture.clock()).toEqual(before);
    await page.getByLabel("Username", { exact: true }).fill(username);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in" }).press("Enter");
    await expect(page.getByText(username, { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
    expect(attempts).toBe(1);
    expect((await context.cookies()).find(c => c.name === "readback_session")?.value).not.toBe(session.value);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally {
    query(`DELETE FROM readback.accounts WHERE username_key = '${username}'`);
  }
});

test("signing out in one browser leaves the other browser signed in", async ({ browser, page, context }) => {
  const username = "devices_" + randomUUID().slice(0, 8);
  const other = await browser.newContext({ baseURL: origin });
  try {
    const options = { headers: { Origin: origin }, data: { username, password } };
    expect((await context.request.post("/api/account/register", options)).status()).toBe(201);
    expect((await other.request.post("/api/account/sign-in", options)).status()).toBe(200);
    const otherPage = await other.newPage();
    await otherPage.goto("/profile");
    await page.goto("/profile");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
    expect((await context.cookies()).some(c => c.name === "readback_session")).toBe(false);
    await otherPage.reload();
    await expect(otherPage.getByText(username, { exact: true })).toBeVisible();
    await page.goto("/profile");
    await expect(page.getByRole("status")).toHaveText(expiry);
  } finally {
    await other.close();
    query(`DELETE FROM readback.accounts WHERE username_key = '${username}'`);
  }
});
