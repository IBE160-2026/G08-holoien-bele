import { expect, test as base } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { query } from "../support/compose-db.mjs";
import { failReceipt } from "../support/receipt-failure.mjs";
import type { ProgressCommand } from "../../src/shared/progress";

const origin = "http://127.0.0.1:3000";
const data = JSON.parse(readFileSync(".docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json", "utf8"));
const path = "/api/progress/" + data.case_id;
const test = base.extend<{ profile: import("@playwright/test").Page }>({
  profile: async ({ page, context }, runTest) => {
    const username = "desk_" + randomUUID().slice(0, 8);
    const result = await context.request.post("/api/account/register", {
      headers: { Origin: origin }, data: { username, password: "Read the original note" },
    });
    expect(result.status()).toBe(201);
    try {
      await page.goto("/profile");
      await runTest(page);
    } finally {
      query(`DELETE FROM readback.accounts WHERE username_key = '${username}'`);
    }
  },
});

test("a pending open submits once and both approved documents restore keyboard focus and scroll", async ({ profile: page, context }) => {
  let count = 0;
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/progress", async route => {
    count++;
    await gate;
    await route.continue();
  });
  const open = page.getByRole("button", { name: "Open case", exact: true });
  await expect(open).toBeEnabled();
  await open.press("Enter");
  try {
    await expect(page.getByRole("status")).toHaveText("Opening the case…");
    await expect(open).toBeDisabled();
    await open.dispatchEvent("click");
    expect(count).toBe(1);
  } finally { release(); }
  await expect(page).toHaveURL(/\/briefing$/);
  await expect(page.getByText(data.player_briefing, { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Rules" })).toBeVisible();
  await expect(page.getByText(/12 shared turns and no countdown/)).toBeVisible();
  await expect(page.getByText(/all three proof items/)).toBeVisible();
  const before = await (await context.request.get(path)).json();
  await expect(page.getByRole("region", { name: "Case documents" }).getByRole("button")).toHaveCount(2);
  for (const id of data.initial_evidence) {
    const { title, text } = data.evidence.find((row: { id: string }) => row.id === id);
    const button = page.getByRole("button", { name: title });
    await button.scrollIntoViewIfNeeded();
    await button.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    expect(await button.evaluate(el => getComputedStyle(el).outlineStyle)).toBe("solid");
    const scroll = await page.evaluate(() => window.scrollY);
    await page.keyboard.press("Enter");
    const reader = page.getByRole("region", { name: title, exact: true });
    await expect(reader.getByText(text, { exact: true })).toBeVisible();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(button).toBeFocused();
    expect(await reader.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.keyboard.press(id === data.initial_evidence[0] ? "Escape" : "Enter");
    await expect(reader).not.toBeVisible();
    await expect(button).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await (await context.request.get(path)).json()).toEqual(before);
  expect(count).toBe(1);
});

test("a committed response lost in transit is recovered with a receipt read", async ({ profile: page }) => {
  let writes = 0;
  let lookups = 0;
  page.on("request", req => { if (req.url().includes("/receipts/")) lookups++; });
  await page.route("**/api/progress", async route => {
    writes++;
    expect((await route.fetch()).status()).toBe(200);
    await route.abort("failed");
  });
  await page.getByRole("button", { name: "Open case" }).click();
  await expect(page).toHaveURL(/\/briefing$/);
  expect(writes).toBe(1);
  expect(lookups).toBe(1);
});

test("rollback leaves the original open unresolved across reload until explicit retry", async ({ profile: page, context }) => {
  const sent: ProgressCommand[] = [];
  await page.route("**/api/progress", async route => {
    const command: ProgressCommand = route.request().postDataJSON();
    sent.push(command);
    if (sent.length > 1) { await route.continue(); return; }
    const restore = failReceipt(command.actionId);
    try {
      const result = await route.fetch();
      expect(result.status()).toBe(503);
      await route.fulfill({ response: result });
    } finally { restore(); }
  });
  await page.getByRole("button", { name: "Open case" }).click();
  const retry = page.getByRole("button", { name: "Retry open case" });
  await expect(retry).toBeVisible();
  await page.reload();
  await expect(retry).toBeEnabled();
  expect(sent).toHaveLength(1);
  expect(await (await context.request.get(path)).json()).toEqual({ caseId: data.case_id, revision: 0, state: { phase: "unopened" } });
  await retry.press("Enter");
  await expect(page).toHaveURL(/\/briefing$/);
  expect(sent).toHaveLength(2);
  expect(sent[1]).toEqual(sent[0]);
});

test("stalled writes and receipt reads time out without replaying an open", async ({ profile: page }) => {
  const sent: ProgressCommand[] = [];
  let reads = 0;
  await page.route("**/api/progress", route => {
    sent.push(route.request().postDataJSON());
    if (sent.length === 2) return route.continue();
    // Keep the first browser request pending, before it reaches the app.
  });
  await page.route("**/receipts/*", route => {
    reads++;
    if (reads > 1) return route.continue();
  });
  const open = page.getByRole("button", { name: "Open case", exact: true });
  await expect(open).toBeEnabled();
  await page.clock.install();
  await open.click();
  await expect.poll(() => sent.length).toBe(1);
  await page.clock.fastForward(10_001);
  await expect.poll(() => reads).toBe(1);
  await page.clock.fastForward(10_001);
  await page.getByRole("button", { name: "Check receipt" }).click();
  const retry = page.getByRole("button", { name: "Retry open case" });
  await expect(retry).toBeEnabled();
  expect(sent).toHaveLength(1);
  await retry.click();
  await expect(page).toHaveURL(/\/briefing$/);
  expect(sent).toEqual([sent[0], sent[0]]);
});

test("refreshing a stale open reads the briefing another tab opened", async ({ profile: page, context }) => {
  const open = page.getByRole("button", { name: "Open case", exact: true });
  await expect(open).toBeEnabled();
  const first = await context.request.post("/api/progress", {
    headers: { Origin: origin }, data: { caseId: data.case_id, actionId: randomUUID(), action: { type: "open" }, expectedRevision: 0 },
  });
  expect(first.ok()).toBe(true);
  let writes = 0;
  page.on("request", req => { if (req.method() === "POST" && req.url().endsWith("/api/progress")) writes++; });
  await open.click();
  await expect(page.getByRole("status")).toHaveText(/Case progress changed/);
  await page.getByRole("link", { name: "Refresh case" }).click();
  await expect(page).toHaveURL(/\/briefing$/);
  expect(writes).toBe(1);
});
