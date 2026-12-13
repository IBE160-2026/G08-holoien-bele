import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import type { ProgressCommand } from "../../src/shared/progress";
import { test, openBriefing, signIn, viewPath } from "../support/saved-briefing";
import { sessionFixture } from "../support/session-clock.mjs";

async function enter(page: Page) {
  const briefing = await openBriefing(page);
  const enterButton = page.getByRole("button", { name: "Enter interview register" });
  await expect(enterButton).toBeEnabled();
  await enterButton.press("Enter");
  await expect(page.getByRole("heading", { name: "Interview register" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Nora Reed" })).toBeEnabled();
  return briefing;
}

async function checkLayout(page: Page) {
  const sheet = page.getByRole("article", { name: "Interview register" });
  const file = page.getByRole("region", { name: "Evidence file" });
  const transcript = (await sheet.boundingBox())!;
  const evidence = (await file.boundingBox())!;
  if (await page.evaluate(() => innerWidth <= 760)) {
    expect(evidence.y).toBeGreaterThanOrEqual(transcript.y + transcript.height);
  } else {
    expect(evidence.x).toBeGreaterThanOrEqual(transcript.x + transcript.width);
    expect(evidence.y).toBe(transcript.y);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

test("fresh and resumed register preserve the cast, free selection, budget and document reader", async ({ page, player }) => {
  const briefing = await enter(page);
  const initial = await (await page.request.get(viewPath)).json();
  const writes: string[] = [];
  page.on("request", request => {
    if (request.url().endsWith("/api/progress") && request.method() === "POST") writes.push(request.postDataJSON().action.type);
  });
  const budget = page.getByRole("region", { name: "Turn budget" });
  await expect(budget.locator("strong")).toHaveText("12 turns remaining");
  expect(await budget.evaluate(el => getComputedStyle(el).position)).toBe("sticky");
  const witnesses = page.getByRole("group", { name: "Interviewees" });
  await expect(witnesses.getByRole("button", { pressed: false })).toHaveCount(3);
  await expect(witnesses.getByRole("button", { pressed: true })).toHaveCount(0);
  await checkLayout(page);
  for (const name of ["Nora Reed", "Elias Ward", "June Park"]) {
    const button = witnesses.getByRole("button", { name });
    await button.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    expect(await button.evaluate(el => getComputedStyle(el).outlineStyle)).toBe("solid");
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("region", { name: "Transcript" }).getByRole("heading", { name })).toBeVisible();
    await expect(page.getByText("No testimony recorded.")).toBeVisible();
    await expect(budget.locator("strong")).toHaveText("12 turns remaining");
  }
  const rules = page.getByRole("navigation", { name: "Case utilities" }).getByRole("button", { name: "Rules" });
  await rules.press("Enter");
  await expect(page.getByRole("dialog", { name: "Rules" })).toContainText("Switching people");
  await page.keyboard.press("Escape");
  await expect(rules).toBeFocused();
  expect(writes).toEqual([]);
  expect(await (await page.request.get(viewPath)).json()).toEqual(initial);
  await page.reload();
  await expect(witnesses.getByRole("button", { pressed: false })).toHaveCount(3);
  await witnesses.getByRole("button", { name: "June Park" }).click();
  await page.getByRole("button", { name: /Are there records of movement/ }).click();
  await expect(budget.locator("strong")).toHaveText("11 turns remaining");
  await witnesses.getByRole("button", { name: "Nora Reed" }).click();
  await expect(witnesses.getByRole("button", { name: "Nora Reed" })).toHaveAttribute("aria-pressed", "true");
  const saved = await (await page.request.get(viewPath)).json();
  expect(saved.state).toMatchObject({ attemptId: briefing.state.attemptId, turns: 11,
    selectedWitnessId: "june", transcript: [{ witnessId: "june", questionId: "J-Q2" }] });
  expect(saved.revision).toBe(initial.revision + 1);
  expect(writes).toEqual(["ask"]);
  await page.getByRole("link", { name: "Profile" }).press("Enter");
  await page.getByRole("button", { name: "Resume" }).press("Enter");
  await expect(witnesses.getByRole("button", { name: "June Park" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Profile" }).press("Enter");
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByRole("link", { name: "Sign in" }).click();
  await signIn(page, player);
  await page.getByRole("button", { name: "Resume" }).press("Enter");
  await expect(witnesses.getByRole("button", { name: "June Park" })).toHaveAttribute("aria-pressed", "true");
  await checkLayout(page);
  for (const card of briefing.state.evidence) {
    const open = page.getByRole("button", { name: "Open " + card.title });
    await open.scrollIntoViewIfNeeded();
    await open.focus();
    const scroll = await page.evaluate(() => scrollY);
    await open.press("Enter");
    const dialog = page.getByRole("dialog", { name: card.title });
    await expect(dialog.getByText(card.text, { exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close document" })).toBeFocused();
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(open).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(scroll);
  }
  expect(await (await page.request.get(viewPath)).json()).toEqual(saved);
  for (const width of [760, 761]) {
    await page.setViewportSize({ width, height: 800 });
    await checkLayout(page);
  }
});

test("an expired uncertain turn blocks new commands and retries the original question after sign-in", async ({ page, player, context }) => {
  await enter(page);
  const session = (await context.cookies()).find(cookie => cookie.name === "readback_session")!;
  const sent: ProgressCommand[] = [];
  await page.route("**/api/progress", async route => {
    sent.push(route.request().postDataJSON());
    if (sent.length === 1) {
      sessionFixture(session.value).age(75, 31);
      await route.abort("failed");
    } else await route.continue();
  });
  await page.getByRole("button", { name: "Nora Reed" }).press("Enter");
  await page.getByRole("region", { name: "Questions" }).getByRole("button").first().press("Enter");
  await expect(page.getByRole("status")).toHaveText(/Your session has expired/);
  await signIn(page, player);
  const retry = page.getByRole("button", { name: "Retry original action" });
  await expect(retry).toBeEnabled();
  await expect(page.getByRole("button", { name: "Resume" })).toHaveCount(0);
  await page.reload();
  await expect(retry).toBeEnabled();
  expect(sent).toHaveLength(1);
  expect((await (await page.request.get(viewPath)).json()).state.selectedWitnessId).toBeNull();
  await retry.press("Enter");
  await expect(page.getByRole("button", { name: "Nora Reed" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("region", { name: "Turn budget" })).toContainText("11 turns remaining");
  expect(sent).toEqual([sent[0], sent[0]]);
});

test("a lost turn response reconciles to the latest paid witness and a stale tab refreshes", async ({ page, player, baseURL }) => {
  expect(player.username).toBeTruthy();
  await enter(page);
  let writes = 0;
  await page.route("**/api/progress", async route => {
    writes++;
    if (writes > 1) { await route.continue(); return; }
    const committed = await route.fetch();
    expect(committed.status()).toBe(200);
    const { current } = await committed.json();
    const next = await page.request.post("/api/progress", { headers: { Origin: baseURL! }, data: {
      caseId: current.caseId, actionId: randomUUID(), expectedRevision: current.revision, action: { type: "ask", witnessId: "elias", questionId: "E-Q1" },
    } });
    expect(next.status()).toBe(200);
    await route.abort("failed");
  });
  await page.getByRole("button", { name: "Nora Reed" }).press("Enter");
  await page.getByRole("region", { name: "Questions" }).getByRole("button").first().press("Enter");
  await expect(page.getByRole("button", { name: "Elias Ward" })).toHaveAttribute("aria-pressed", "true");
  const saved = await (await page.request.get(viewPath)).json();
  const next = await page.request.post("/api/progress", { headers: { Origin: baseURL! }, data: {
    caseId: saved.caseId, actionId: randomUUID(), expectedRevision: saved.revision, action: { type: "ask", witnessId: "june", questionId: "J-Q1" },
  } });
  expect(next.status()).toBe(200);
  await page.getByRole("button", { name: "Nora Reed" }).press("Enter");
  await page.getByRole("region", { name: "Questions" }).getByRole("button").nth(1).press("Enter");
  await expect(page.getByRole("status")).toContainText("Case progress changed");
  await page.getByRole("link", { name: "Refresh case" }).press("Enter");
  await expect(page.getByRole("button", { name: "June Park" })).toHaveAttribute("aria-pressed", "true");
  expect(writes).toBe(2);
});

test("enter stays pending until the saved register is known and never repeats the write", async ({ page, player }) => {
  await openBriefing(page);
  let writes = 0;
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/progress", async route => {
    writes++;
    await gate;
    expect((await route.fetch()).status()).toBe(200);
    await route.fulfill({ status: 408, json: { message: "Request timed out" } });
  });
  const enterButton = page.getByRole("button", { name: "Enter interview register" });
  await enterButton.click();
  try {
    await expect(enterButton).toBeDisabled();
    await expect(page.getByRole("status")).toHaveText("Saving your progress…");
    await enterButton.dispatchEvent("click");
    expect(writes).toBe(1);
  } finally { release(); }
  await expect(page.getByRole("heading", { name: "Interview register" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Interviewees" }).getByRole("button", { pressed: false })).toHaveCount(3);
  await page.getByRole("link", { name: "Profile" }).click();
  await expect(page.getByText(player.username, { exact: true })).toBeVisible();
  expect(writes).toBe(1);
});
