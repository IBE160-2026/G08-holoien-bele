import { expect } from "@playwright/test";
import { openBriefing, test, viewPath } from "../support/saved-briefing";
import { query } from "../support/compose-db.mjs";

test("20 warm confirmations reach a usable saved verdict within NFR-6", async ({ page, player, browser }) => {
  test.setTimeout(180_000);
  const briefing = await openBriefing(page);
  await page.getByRole("button", { name: "Enter interview register" }).click();
  await expect(page.getByRole("button", { name: "Make accusation" })).toBeEnabled();
  const where = `attempt_id = '${briefing.state.attemptId}' AND account_id = (SELECT id FROM readback.accounts WHERE username_key = '${player.username}')`;
  const initial = query(`SELECT state FROM readback.save_slots WHERE ${where}`).replaceAll("'", "''");
  const samples: number[] = [];
  for (let i = 0; i <= 20; i++) {
    if (i) {
      // Restore only this fixture's register between measured confirmations.
      query(`UPDATE readback.save_slots SET state = '${initial}'::jsonb, completed_attempt_id = NULL, revision = revision + 1 WHERE ${where}`);
      // A completed page reloads to Profile. Re-enter the restored fixture for the next sample.
      await page.goto("/interview");
    }
    await page.getByRole("button", { name: "Make accusation" }).click();
    await page.getByRole("radio", { name: "Nora Reed" }).check();
    await page.getByRole("button", { name: "Review accusation" }).click();
    await page.getByRole("button", { name: "Confirm accusation" }).focus();
    const start = performance.now();
    await page.keyboard.press("Enter");
    const verdict = page.getByRole("dialog", { name: "Investigation failed" });
    await expect(verdict).toBeVisible();
    await expect(verdict.getByRole("button", { name: "Review submission" })).toBeFocused();
    if (i) samples.push(Math.ceil(performance.now() - start));
    expect((await (await page.request.get(viewPath)).json()).state).toEqual({ phase: "complete" });
  }
  console.log(`Confirm accusation NFR-6 / ${browser.browserType().name()} ${browser.version()} / milliseconds: ${JSON.stringify(samples)}`);
  expect(samples.filter(ms => ms <= 2000).length).toBeGreaterThanOrEqual(19);
});
