import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import { openBriefing, test, viewPath } from "../support/saved-briefing";
import { query } from "../support/compose-db.mjs";
import { exhaustWithDeflection } from "../support/exhausted-register.mjs";
import { readFileSync } from "node:fs";
import type { ActiveView, ProgressAction, SubmissionReview } from "../../src/shared/progress";

const approved = JSON.parse(readFileSync(".docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json", "utf8"));

async function inspectSubmission(page: Page, before: ActiveView, submitted: string[]) {
  const reviewButton = page.getByRole("button", { name: "Review submission" });
  await expect(reviewButton).toBeFocused();
  const request = page.waitForResponse(response => response.url().endsWith("/review") && response.request().postDataJSON().operation === "open");
  await reviewButton.press("Enter");
  const response = await request;
  expect(response.status()).toBe(200);
  const { review }: { review: SubmissionReview } = await response.json();
  expect(Object.keys(review).sort()).toEqual(["evidence", "submission", "transcript", "witnesses"]);
  expect(review.transcript).toEqual(before.transcript);
  expect(review.evidence).toEqual(before.evidence.map(({ id, title, text, unread }) => ({ id, title, text, unread })));
  await expect(page.getByRole("heading", { name: "Submission review" })).toBeFocused();
  const picks = page.locator(".accusation-picks");
  await expect(picks).toContainText(before.witnesses.find(witness => witness.id === review.submission.witnessId)!.name);
  expect(await picks.getByRole("listitem").allTextContents()).toEqual(submitted);
  const exchanges = page.getByRole("region", { name: "Chronological transcript" }).getByRole("listitem");
  await expect(exchanges).toHaveCount(before.transcript.length);
  for (const [index, entry] of before.transcript.entries()) {
    const row = exchanges.nth(index);
    await expect(row.getByRole("heading")).toHaveText(before.witnesses.find(witness => witness.id === entry.witnessId)!.name);
    await expect(row.locator("p").nth(0)).toHaveText(`Line ${entry.line} · ${entry.evidenceId ? "Document" : "Q."} ${entry.prompt}`);
    await expect(row.locator("p").nth(1)).toHaveText(`Line ${entry.line + 1} · A. ${entry.answer}`);
  }
  const file = page.getByRole("region", { name: "Collected documents" });
  const card = before.evidence.find(card => card.unread) ?? before.evidence[0];
  const opener = file.getByRole("button", { name: "Open " + card.title });
  const snapshot = () => query(`SELECT to_jsonb(s) FROM readback.save_slots s WHERE attempt_id = '${before.attemptId}'`);
  const saved = snapshot();
  await page.evaluate(() => { document.addEventListener("play", () => sessionStorage.setItem("review-cue", "played"), true); });
  await opener.press("Enter");
  const dialog = page.getByRole("dialog", { name: card.title });
  await expect(dialog).toContainText(card.text);
  await expect(dialog.getByRole("button", { name: "Close document" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  if (card.unread) await expect(file.getByRole("listitem").filter({ hasText: card.title })).toContainText("New");
  expect(await page.evaluate(() => sessionStorage.getItem("review-cue"))).toBeNull();
  expect(snapshot()).toBe(saved);
  expect(await page.content()).not.toContain(approved.solution_text);
  const reveal = page.waitForResponse(response => response.url().endsWith("/review") && response.request().postDataJSON().operation === "reveal");
  await page.getByRole("button", { name: "Reveal solution" }).press("Enter");
  const payload = await (await reveal).json();
  expect(payload.solution.explanation).toBe(approved.solution_text);
  await expect(page.getByRole("heading", { name: "Case solution" })).toBeFocused();
  await expect(page.getByText(approved.solution_text, { exact: true })).toBeVisible();
  expect(snapshot()).toBe(saved);
  return { path: new URL(response.url()).pathname, key: response.request().postDataJSON().key as string };
}

const read = async (page: Page) => (await page.request.get(viewPath)).json();
async function enter(page: Page) {
  await openBriefing(page);
  await page.getByRole("button", { name: "Enter interview register" }).click();
  await expect(page.getByRole("button", { name: "Make accusation" })).toBeEnabled();
}
async function review(page: Page, name: string) {
  await page.getByRole("button", { name: "Make accusation" }).press("Enter");
  await page.getByRole("radio", { name }).press("Space");
  await page.getByRole("button", { name: "Review accusation" }).press("Enter");
}
function commands(page: Page, baseURL: string, initial: number) {
  let revision = initial;
  return async (action: ProgressAction) => {
    const res = await page.request.post("/api/progress", { headers: { Origin: baseURL }, data: {
      caseId: "the-last-invoice", expectedRevision: revision, actionId: randomUUID(), action,
    } });
    expect(res.ok()).toBe(true);
    const { current } = await res.json();
    revision = current.revision;
    return current;
  };
}

test("pre-question cancellation, pending submission, explicit identical retry and lost verdict recovery", async ({ page, player }) => {
  expect(player.username).toBeTruthy();
  await enter(page);
  const before = await read(page);
  await review(page, "Elias Ward");
  await expect(page.getByRole("dialog")).toContainText("No documents");
  await expect(page.getByRole("dialog")).toContainText("Confirming ends this attempt");
  await page.getByRole("button", { name: "Cancel" }).press("Enter");
  await expect(page.getByRole("button", { name: "Make accusation" })).toBeFocused();
  expect(await read(page)).toEqual(before);
  await review(page, "Elias Ward");
  const posted: string[] = [];
  let unlock!: () => void;
  const gate = new Promise<void>(resolve => { unlock = resolve; });
  await page.route("**/api/progress", async route => {
    posted.push(route.request().postData()!);
    if (posted.length === 1) await gate;
    else expect((await route.fetch()).headers()["readback-receipt"]).toBe("created");
    await route.abort("failed");
  });
  const confirm = page.getByRole("button", { name: "Confirm accusation" });
  await confirm.press("Enter");
  await expect(confirm).toBeDisabled();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(posted).toHaveLength(1);
  unlock();
  const retry = page.getByRole("button", { name: "Retry accusation" });
  await expect(retry).toBeEnabled();
  await expect(confirm).toBeDisabled();
  await expect(page.getByRole("button", { name: "Edit selections" })).toBeDisabled();
  expect(await read(page)).toEqual(before);
  await retry.press("Enter");
  const result = page.getByRole("dialog", { name: "Investigation failed" });
  await expect(result).toContainText("The person you accused was not the culprit.");
  await expect(result).toContainText("Elias Ward");
  expect(posted).toHaveLength(2);
  expect(posted[0]).toBe(posted[1]);
  await inspectSubmission(page, before.state, []);
  await page.getByRole("link", { name: "Return to Profile" }).press("Enter");
  await expect(page.getByText("Complete", { exact: true })).toBeVisible();
  expect((await read(page)).revision).toEqual(before.revision + 1);
});

for (const proved of [false, true]) {
  test(proved ? "all three documents prove the accusation" : "zero-turn accusation with substituted evidence fails for insufficient proof",
    async ({ page, player, baseURL }) => {
      expect(player.username).toBeTruthy();
      const opened = await openBriefing(page);
      const act = commands(page, baseURL!, opened.revision);
      if (proved) {
        for (const action of [
          { type: "enter-register" }, { type: "select-witness", witnessId: "elias" },
          { type: "ask", witnessId: "elias", questionId: "E-Q2" }, { type: "select-witness", witnessId: "june" },
          { type: "ask", witnessId: "june", questionId: "J-Q2" }, { type: "select-witness", witnessId: "nora" },
          { type: "confront", witnessId: "nora", evidenceId: "E3" }, { type: "confront", witnessId: "nora", evidenceId: "E4" },
        ] as ProgressAction[]) await act(action);
      } else await exhaustWithDeflection(act);
      await page.goto("/interview");
      const before = await read(page);
      if (!proved) expect(before.state.turns).toBe(0);
      await page.getByRole("button", { name: "Make accusation" }).click();
      await page.getByRole("radio", { name: "Nora Reed" }).check();
      const docs = [proved ? "E5" : "E1", "E4", "E3"].map(id => before.state.evidence.find((card: { id: string }) => card.id === id).title);
      for (const title of docs) await page.getByRole("checkbox", { name: title }).check();
      const unselected = page.getByRole("checkbox", { checked: false }).first();
      await expect(unselected).toBeDisabled();
      await page.getByRole("button", { name: "Review accusation" }).click();
      for (const title of docs) await expect(page.getByRole("dialog")).toContainText(title);
      await page.getByRole("button", { name: "Confirm accusation" }).click();
      const result = page.getByRole("dialog", { name: proved ? "Investigation successful" : "Investigation failed" });
      await expect(result).toContainText(proved ? "proved the accusation" : "your submitted documents did not prove");
      for (const title of docs) await expect(result).toContainText(title);
      const flow = await inspectSubmission(page, before.state, docs);
      if (proved) await page.getByRole("link", { name: "Return to Profile" }).click();
      else await page.reload();
      await expect(page.getByText("Complete", { exact: true })).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect.poll(async () => (await page.request.post(flow.path, { headers: { Origin: baseURL! },
        data: { operation: "reveal", key: flow.key } })).status()).toBe(404);
    });
}

test("Escape from the result returns to Profile and revokes the immediate review", async ({ page, player, baseURL }) => {
  expect(player.username).toBeTruthy();
  await enter(page);
  const before = await read(page);
  await review(page, "June Park");
  const sent = page.waitForRequest(request => request.method() === "POST" && new URL(request.url()).pathname === "/api/progress");
  await page.getByRole("button", { name: "Confirm accusation" }).press("Enter");
  const key = (await sent).headers()["readback-review-key"];
  await expect(page.getByRole("button", { name: "Review submission" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Complete", { exact: true })).toBeVisible();
  expect((await page.request.post(viewPath + "/attempts/" + before.state.attemptId + "/review", {
    headers: { Origin: baseURL! }, data: { operation: "open", key },
  })).status()).toBe(404);
});

test("review detects replacement in another tab and returns to the current Profile", async ({ page, player, context }) => {
  await enter(page);
  const before = await read(page);
  const scope = `attempt_id = '${before.state.attemptId}' AND account_id = (SELECT id FROM readback.accounts WHERE username_key = '${player.username}')`;
  const register = query(`SELECT state FROM readback.save_slots WHERE ${scope}`).replaceAll("'", "''");
  await review(page, "Nora Reed");
  await page.getByRole("button", { name: "Confirm accusation" }).press("Enter");
  await page.getByRole("button", { name: "Review submission" }).press("Enter");
  await expect(page.getByRole("heading", { name: "Submission review" })).toBeFocused();
  const second = await context.newPage();
  await second.goto("/profile");
  await expect(second.getByText("Complete", { exact: true })).toBeVisible();
  // Simulate the replacement transaction until Story 4.3 supplies the Replay control.
  query(`UPDATE readback.save_slots SET state = '${register}'::jsonb, attempt_id = '${randomUUID()}', completed_attempt_id = NULL,
    revision = revision + 1 WHERE ${scope}`);
  await page.bringToFront();
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible({ timeout: 12_000 });
  await expect(page.getByText("In progress", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reveal solution" })).toHaveCount(0);
});

test("another tab restarts while the accusation is under review", async ({ page, player, context }) => {
  expect(player.username).toBeTruthy();
  await enter(page);
  await review(page, "Nora Reed");
  const second = await context.newPage();
  await second.goto("/profile");
  await second.getByRole("button", { name: "Restart", exact: true }).click();
  await second.getByRole("button", { name: "Confirm restart" }).click();
  await expect(second.getByRole("heading", { name: "Case briefing" })).toBeVisible();
  const replacement = await read(second);
  await page.getByRole("button", { name: "Confirm accusation" }).click();
  await expect(page.getByRole("dialog")).toContainText("Case progress changed");
  await page.getByRole("link", { name: "Refresh case" }).click();
  await expect(page.getByRole("heading", { name: "Case briefing" })).toBeVisible();
  expect(await read(page)).toEqual(replacement);
});


test("a historical verdict receipt reconciles to Profile after the completion has been replaced", async ({ page, player }) => {
  await enter(page);
  const before = await read(page);
  const scope = `attempt_id = '${before.state.attemptId}' AND account_id = (SELECT id FROM readback.accounts WHERE username_key = '${player.username}')`;
  const register = query(`SELECT state FROM readback.save_slots WHERE ${scope}`).replaceAll("'", "''");
  await review(page, "Nora Reed");
  await page.route("**/api/progress", async route => {
    const response = await route.fetch();
    expect((await response.json()).outcome.verdict).toBe("insufficient-proof");
    // Simulate a future replay replacing just this fixture before receipt lookup.
    query(`UPDATE readback.save_slots SET attempt_id = '${randomUUID()}', state = '${register}'::jsonb, revision = revision + 1 WHERE ${scope}`);
    await route.abort("failed");
  });
  await page.getByRole("button", { name: "Confirm accusation" }).click();
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  await expect(page.getByText("In progress", { exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const current = await read(page);
  expect(current.revision).toBe(before.revision + 2);
  expect(current.state.attemptId).not.toBe(before.state.attemptId);
});
