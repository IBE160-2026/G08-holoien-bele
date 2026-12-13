import { execFileSync } from "node:child_process";
import { expect } from "@playwright/test";
import { test, openBriefing, viewPath } from "../support/saved-briefing";
import { query } from "../support/compose-db.mjs";

test("warm single-player new question and transcript review meet NFR-6", async ({ page, browser, player }) => {
  test.setTimeout(300_000);
  const briefing = await openBriefing(page);
  await page.getByRole("button", { name: "Enter interview register" }).click();
  const ask = page.getByRole("button", { name: /What was the payment review meant to examine.*1 turn/ });
  const reread = page.getByRole("button", { name: /What was the payment review meant to examine.*Read again free/ });
  const review = page.getByRole("dialog", { name: "Previous testimony" });
  const slip = page.getByRole("complementary", { name: "Filing slip" });
  await expect(page.getByRole("button", { name: "Elias Ward" })).toBeEnabled();
  // Only this disposable player's register is reset. Its revision remains monotonic.
  const attemptId = briefing.state.attemptId;
  const where = `attempt_id = '${attemptId}' AND account_id = (SELECT id FROM readback.accounts WHERE username_key = '${player.username}')`;
  const baseline = query(`SELECT state FROM readback.save_slots WHERE ${where}`).replaceAll("'", "''");
  async function prepareQuestion() {
    query(`UPDATE readback.save_slots SET state = '${baseline}'::jsonb, revision = revision + 1 WHERE ${where}`);
    await page.reload();
    await page.getByRole("button", { name: "Elias Ward" }).click();
    await expect(ask).toBeEnabled();
    await ask.focus();
  }
  async function commitQuestion() {
    await page.keyboard.press("Enter");
    await slip.getByRole("button", { name: "Open Supplier payment report" }).waitFor({ timeout: 5000 });
    await expect(reread).toBeEnabled({ timeout: 5000 });
    await expect(page.getByRole("region", { name: "Turn budget" }).locator("strong")).toHaveText("11 turns remaining", { timeout: 5000 });
  }
  await prepareQuestion();
  await commitQuestion();
  const saved = await (await page.request.get(viewPath)).json();
  const answer = saved.state.transcript[0].answer;
  async function openReview() {
    await page.keyboard.press("Enter");
    await expect(review).toContainText(answer, { timeout: 5000 });
    await expect(review.getByRole("button", { name: "Close testimony" })).toBeFocused({ timeout: 5000 });
  }
  await reread.focus();
  await openReview();
  await page.keyboard.press("Escape");

  async function measure(label: string, prepare: () => Promise<void>, action: () => Promise<void>) {
    const samples: (number | null)[] = [];
    for (let i = 0; i < 20; i++) {
      try {
        await prepare();
        const start = performance.now();
        await action();
        samples.push(Math.ceil(performance.now() - start));
      } catch (error) {
        console.error(`${label} sample ${i + 1} failed`, error);
        samples.push(null);
      }
    }
    console.log(`${label} NFR-6 / ${browser.browserType().name()} ${browser.version()} / milliseconds: ${JSON.stringify(samples)}`);
    return samples.filter(ms => ms !== null && ms <= 2000).length;
  }
  const questionHits = await measure("New question", prepareQuestion, commitQuestion);
  await prepareQuestion();
  await commitQuestion();
  const beforeReview = await (await page.request.get(viewPath)).json();
  const reviewHits = await measure("Transcript review", async () => {
    if (await review.isVisible()) await page.keyboard.press("Escape");
    await reread.focus();
  }, openReview);
  expect(await (await page.request.get(viewPath)).json()).toEqual(beforeReview);
  expect(questionHits).toBeGreaterThanOrEqual(19);
  expect(reviewHits).toBeGreaterThanOrEqual(19);
});

test("a discovered document, original answer and receipt survive container recreation", async ({ page, player, baseURL }) => {
  test.setTimeout(240_000);
  expect(player.username).toBeTruthy();
  await openBriefing(page);
  await page.getByRole("button", { name: "Enter interview register" }).click();
  await page.getByRole("button", { name: "June Park" }).click();
  const ask = page.getByRole("button", { name: /Can you check Elias.*1 turn/ });
  const captured = page.waitForRequest(r => r.method() === "POST" && new URL(r.url()).pathname === "/api/progress");
  await ask.click();
  const command = (await captured).postDataJSON();
  await expect(page.getByRole("complementary", { name: "Filing slip" })).toContainText("Archive attendance record");
  const saved = await (await page.request.get(viewPath)).json();
  execFileSync("docker", ["compose", "up", "--force-recreate", "--wait", "--wait-timeout", "180"], { stdio: "inherit" });
  await page.goto("/profile");
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByRole("button", { name: /Can you check Elias.*Read again free/ })).toBeEnabled();
  await expect(page.getByRole("region", { name: "Transcript" })).toContainText(saved.state.transcript[0].answer);
  await expect(page.getByRole("region", { name: "Evidence file" }).getByText("New", { exact: true })).toHaveCount(1);
  await expect(page.getByRole("complementary", { name: "Filing slip" })).toHaveCount(0);
  expect(await (await page.request.get(viewPath)).json()).toEqual(saved);
  const replay = await page.request.post("/api/progress", { headers: { Origin: baseURL! }, data: command });
  expect(replay.headers()["readback-receipt"]).toBe("replayed");
  expect((await replay.json()).current).toEqual(saved);
});
