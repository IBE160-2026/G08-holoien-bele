import { randomUUID } from "node:crypto";
import { expect } from "@playwright/test";
import data from "../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json";
import type { ProgressAction } from "../../src/shared/progress";
import { openBriefing, test, viewPath } from "../support/saved-briefing";
import { query } from "../support/compose-db.mjs";

test("warm confirmed admissions and opening unread evidence meet NFR-6 including their database writes", async ({ page, browser, player, baseURL }) => {
  test.setTimeout(300_000);
  const briefing = await openBriefing(page);
  let revision = briefing.revision;
  const setup: ProgressAction[] = [
    { type: "enter-register" }, { type: "select-witness", witnessId: "elias" },
    { type: "ask", witnessId: "elias", questionId: "E-Q2" }, { type: "read-evidence", evidenceId: "E4" },
    { type: "select-witness", witnessId: "june" }, { type: "ask", witnessId: "june", questionId: "J-Q2" },
    { type: "select-witness", witnessId: "nora" }, { type: "confront", witnessId: "nora", evidenceId: "E3" },
  ];
  for (const action of setup) {
    const reply = await page.request.post("/api/progress", { headers: { Origin: baseURL! }, data: {
      caseId: data.case_id, action, expectedRevision: revision, actionId: randomUUID(),
    } });
    expect(reply.status()).toBe(200);
    revision = (await reply.json()).current.revision;
  }
  const where = `attempt_id = '${briefing.state.attemptId}' AND account_id = (SELECT id FROM readback.accounts WHERE username_key = '${player.username}')`;
  const snapshot = () => query(`SELECT state FROM readback.save_slots WHERE ${where}`).replaceAll("'", "''");
  const beforeAdmission = snapshot();
  await page.goto("/interview");
  const file = page.getByRole("region", { name: "Evidence file" });
  const card = data.evidence.find(item => item.id === "E5")!;
  const openPayment = file.getByRole("button", { name: "Open Supplier payment report" });
  const openAdmission = file.getByRole("button", { name: "Open " + card.title });
  const present = page.getByRole("button", { name: "Present to Nora Reed · 1 turn" });
  const confirm = page.getByRole("button", { name: "Confirm presentation · 1 turn" });
  async function prepare(snapshot: string) {
    query(`UPDATE readback.save_slots SET state = '${snapshot}'::jsonb, revision = revision + 1 WHERE ${where}`);
    await page.reload();
    await expect(openPayment).toBeEnabled();
  }
  async function prepareConfirmation() {
    await openPayment.press("Enter");
    await present.press("Enter");
    await confirm.focus();
  }
  async function commit() {
    await page.keyboard.press("Enter");
    await expect(page.getByRole("complementary", { name: "Filing slip" })).toContainText(card.title);
    await expect(page.getByRole("region", { name: "Turn budget" }).locator("strong")).toHaveText("8 turns remaining");
    await expect(openAdmission).toBeEnabled();
  }
  async function review() {
    await page.keyboard.press("Enter");
    const reader = page.getByRole("dialog", { name: card.title });
    await expect(reader.getByText(card.text, { exact: true })).toBeVisible();
    await expect(reader.getByRole("button", { name: "Close document" })).toBeFocused();
    // Enabled only after the read marker's command has returned committed state.
    await expect(reader.getByRole("button", { name: "Present to Nora Reed · 1 turn" })).toBeEnabled();
    await expect(file.getByRole("listitem").filter({ hasText: card.title }).getByText("New", { exact: true })).toHaveCount(0);
  }
  await expect(openPayment).toBeEnabled();
  await prepareConfirmation();
  await commit();
  const beforeReview = snapshot();
  await openAdmission.focus();
  await review();
  for (const group of ["New confrontation", "Evidence review"]) {
    const samples: (number | null)[] = [];
    for (let i = 0; i < 20; i++) {
      if (group === "New confrontation") { await prepare(beforeAdmission); await prepareConfirmation(); }
      else { await prepare(beforeReview); await openAdmission.focus(); }
      const start = performance.now();
      try {
        if (group === "New confrontation") await commit();
        else await review();
        samples.push(Math.ceil(performance.now() - start));
      } catch (error) {
        console.error(`${group} sample ${i + 1}`, error);
        samples.push(null);
      }
    }
    console.log(`${group} NFR-6 / ${browser.browserType().name()} ${browser.version()} / milliseconds: ${JSON.stringify(samples)}`);
    expect(samples.filter(ms => ms !== null && ms <= 2000).length).toBeGreaterThanOrEqual(19);
  }
  const state = (await (await page.request.get(viewPath)).json()).state;
  expect(state.turns).toBe(8);
  expect(state.transcript).toHaveLength(4);
  expect(state.evidence.find((e: { id: string }) => e.id === "E5").unread).toBe(false);
});
