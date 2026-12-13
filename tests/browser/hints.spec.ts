import { randomUUID } from "node:crypto";
import { expect } from "@playwright/test";
import type { ProgressAction } from "../../src/shared/progress";
import data from "../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json";
import { exhaustWithDeflection } from "../support/exhausted-register.mjs";
import { openBriefing, test, viewPath } from "../support/saved-briefing";

test("explicit hints use the current register, support keyboard dismissal and recover a stale tab", async ({ page, player, baseURL }) => {
  expect(player.username).toBeTruthy();
  await openBriefing(page);
  let requests = 0;
  page.on("request", request => { if (request.url().endsWith("/hint")) requests++; });
  await page.getByRole("button", { name: "Enter interview register" }).click();
  const hint = page.getByRole("region", { name: "Turn budget" }).getByRole("button", { name: "Hint", exact: true, disabled: false });
  await expect(hint).toBeEnabled();
  expect(requests).toBe(0);
  const dialog = page.getByRole("dialog", { name: "Hint" });
  const show = async (id: string) => {
    await hint.press("Enter");
    await expect(dialog.getByRole("status")).toHaveText(data.hint_rules.find(rule => rule.id === id)!.text);
    await expect(dialog.getByRole("button", { name: "Close hint" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(hint).toBeFocused();
  };
  await show("H-landing");
  await show("H-landing");
  await page.getByRole("button", { name: "June Park" }).click();
  await page.getByRole("button", { name: /Are there records of movement/ }).click();
  await expect(page.getByRole("region", { name: "Turn budget" })).toContainText("11 turns remaining");
  await show("H-return");
  expect(requests).toBe(3);
  const current = await (await page.request.get(viewPath)).json();
  const changed = await page.request.post("/api/progress", { headers: { Origin: baseURL! }, data: {
    caseId: data.case_id, actionId: randomUUID(), expectedRevision: current.revision, action: { type: "ask", witnessId: "nora", questionId: "N-Q1" },
  } });
  expect(changed.status()).toBe(200);
  await hint.press("Enter");
  await expect(dialog.getByRole("status")).toContainText("Case progress changed");
  await dialog.getByRole("link", { name: "Refresh case" }).click();
  await expect(page.getByRole("button", { name: "Nora Reed" })).toHaveAttribute("aria-pressed", "true");
  await show("H-return");
});

test("after the final turn earns the admission, the earlier deflection can still be read", async ({ page, player, baseURL }) => {
  expect(player.username).toBeTruthy();
  const briefing = await openBriefing(page);
  let revision = briefing.revision;
  await exhaustWithDeflection(async (action: ProgressAction) => {
    const result = await page.request.post("/api/progress", { headers: { Origin: baseURL! }, data: {
      caseId: data.case_id, actionId: randomUUID(), expectedRevision: revision, action,
    } });
    expect(result.status()).toBe(200);
    const { current } = await result.json();
    revision = current.revision;
    return current;
  });
  await page.goto("/interview");
  const read = async () => (await (await page.request.get(viewPath)).json()).state;
  const before = await read();
  expect(before.evidence).toContainEqual(expect.objectContaining({ id: "E5" }));
  const question = data.questions.find(q => q.id === "N-Q1")!;
  const deflection = data.confrontations.find(pair => pair.id === "C-nora-E4")!.responses[1].text;
  await expect(page.getByRole("region", { name: "Turn budget" })).toContainText("0 turns remaining");
  await page.getByRole("button", { name: "Hint", exact: true, disabled: false }).press("Enter");
  const dialog = page.getByRole("dialog", { name: "Hint" });
  await expect(dialog.getByRole("status")).toHaveText(data.hint_rules[0].text);
  await dialog.getByRole("button", { name: "Close hint" }).press("Enter");
  await page.getByRole("button", { name: new RegExp(question.prompt) }).press("Enter");
  await expect(page.getByRole("dialog", { name: "Previous testimony" })).toContainText(before.transcript.find((e: { questionId?: string }) => e.questionId === "N-Q1").answer);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /Did you hear an argument/ })).toBeDisabled();
  expect(await read()).toEqual(before);

  const file = page.getByRole("region", { name: "Evidence file" });
  const payment = file.getByRole("listitem").filter({ hasText: "Supplier payment report" });
  await expect(payment).toContainText("New");
  let presentations = 0;
  page.on("request", request => {
    if (request.url().endsWith("/api/progress") && request.postDataJSON()?.action.type === "confront") presentations++;
  });
  await payment.getByRole("button").press("Enter");
  const reader = page.getByRole("region", { name: "Supplier payment report", exact: true });
  await expect(reader).toContainText(data.evidence.find(card => card.id === "E4")!.text);
  await expect(reader.getByRole("button", { name: /Present to Nora Reed/ })).toBeDisabled();
  await reader.getByRole("button", { name: "Read previous response free" }).press("Enter");
  await expect(page.locator("#answer-nora-2")).toBeFocused();
  await expect(page.locator("#answer-nora-2")).toContainText(deflection);
  expect(presentations).toBe(0);
  await expect(payment.getByText("New", { exact: true })).toHaveCount(0);
  expect(await read()).toEqual(before);
});
