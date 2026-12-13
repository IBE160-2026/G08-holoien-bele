import { expect } from "@playwright/test";
import { test, openBriefing, signIn, viewPath } from "../support/saved-briefing";
import { sessionFixture } from "../support/session-clock.mjs";
import type { ProgressCommand } from "../../src/shared/progress";

test("Resume restores the same briefing after reload and a new sign-in", async ({ page, player }) => {
  const saved = await openBriefing(page);
  await page.reload();
  await expect(page.getByText(saved.state.briefing)).toBeVisible();
  await page.getByRole("link", { name: "Profile" }).click();
  const resume = page.getByRole("button", { name: "Resume" });
  await expect(page.getByText("In progress", { exact: true })).toBeVisible();
  await expect(resume).toBeEnabled();
  await page.reload();
  await resume.press("Enter");
  await expect(page.getByRole("heading", { name: "Case briefing" })).toBeVisible();
  await page.getByRole("link", { name: "Profile" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByRole("link", { name: "Sign in" }).click();
  await signIn(page, player);
  await resume.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(resume).toBeFocused();
  expect(await resume.evaluate(el => getComputedStyle(el).outlineStyle)).toBe("solid");
  await resume.press("Enter");
  await expect(page.getByText(saved.state.briefing)).toBeVisible();
  await expect(page.getByText(/You have 12 shared turns/)).toBeVisible();
  for (const card of saved.state.evidence) {
    await page.getByRole("button", { name: card.title }).click();
    const dialog = page.getByRole("region", { name: card.title, exact: true });
    await expect(dialog.getByText(card.text, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: card.title, exact: true }).click();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await (await page.request.get(viewPath)).json()).toEqual(saved);
});

for (const committed of [false, true]) {
  test(`expired session reconciles a ${committed ? "committed" : "missing"} open before another case action`, async ({ page, context, player }) => {
    const session = (await context.cookies()).find(cookie => cookie.name === "readback_session")!;
    const commands: ProgressCommand[] = [];
    await page.route("**/api/progress", async route => {
      commands.push(route.request().postDataJSON());
      if (commands.length > 1) { await route.continue(); return; }
      if (committed) expect((await route.fetch()).status()).toBe(200);
      sessionFixture(session.value).age(75, 31);
      await route.abort("failed");
    });
    let reads = 0;
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route("**/receipts/*", async route => {
      reads++;
      if (reads === 2) await gate;
      await route.continue();
    });
    await page.goto("/profile");
    await page.getByRole("button", { name: "Open case" }).click();
    await expect(page.getByRole("status")).toHaveText(/Your session has expired/);
    await signIn(page, player);
    try {
      await expect(page.getByRole("status")).toHaveText("Checking the action receipt…");
      await expect(page.getByRole("button", { name: /Resume|Retry open case/ })).toHaveCount(0);
      if (!committed) await expect(page.getByRole("button", { name: "Open case" })).toBeDisabled();
      expect(commands).toHaveLength(1);
    } finally { release(); }

    if (!committed) {
      const retry = page.getByRole("button", { name: "Retry open case" });
      await expect(retry).toBeEnabled();
      expect((await (await context.request.get(viewPath)).json()).revision).toBe(0);
      expect(commands).toHaveLength(1);
      await retry.press("Enter");
      await expect.poll(() => commands).toEqual([commands[0], commands[0]]);
    }
    await expect(page.getByRole("heading", { name: "Case briefing" })).toBeVisible();
    expect(reads).toBe(2);
    expect(commands).toHaveLength(committed ? 1 : 2);
    const current = await (await context.request.get(viewPath)).json();
    expect(current.revision).toBe(1);
    const receipt = await (await context.request.get(viewPath + "/receipts/" + commands[0].actionId)).json();
    expect(receipt.current).toEqual(current);
    expect(receipt.outcome.attemptId).toBe(current.state.attemptId);
  });
}
