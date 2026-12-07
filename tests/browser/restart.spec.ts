import { randomUUID } from "node:crypto";
import { expect } from "@playwright/test";
import { test, openBriefing, viewPath } from "../support/saved-briefing";

test("Profile warns before restarting and restores focus and progress on cancel or Escape", async ({ page, player }) => {
  expect(player.username).toBeTruthy();
  const original = await openBriefing(page);
  await page.getByRole("button", { name: "Enter interview register" }).click();
  await page.getByRole("button", { name: "June Park" }).click();
  await page.getByRole("button", { name: /Are there records of movement/ }).click();
  await expect(page.getByRole("complementary", { name: "Filing slip" })).toBeVisible();
  const saved = await (await page.request.get(viewPath)).json();
  await page.getByRole("link", { name: "Profile" }).click();
  const restart = page.getByRole("button", { name: "Restart", exact: true });
  const dialog = page.getByRole("dialog", { name: "Restart this investigation?" });
  const cancel = dialog.getByRole("button", { name: "Cancel" });
  const confirm = dialog.getByRole("button", { name: "Confirm restart" });
  const writes: string[] = [];
  page.on("request", req => {
    if (new URL(req.url()).pathname === "/api/progress" && req.method() === "POST") writes.push(req.postDataJSON().action.type);
  });
  await expect(restart).toBeEnabled();
  await restart.press("Enter");
  await expect(cancel).toBeFocused();
  await expect(dialog).toHaveAccessibleDescription(/replaces this investigation/);
  await page.keyboard.press("Tab");
  await expect(confirm).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(restart).toBeFocused();
  await restart.press("Enter");
  await cancel.press("Enter");
  await expect(restart).toBeFocused();
  expect(writes).toEqual([]);
  expect(await (await page.request.get(viewPath)).json()).toEqual(saved);
  await page.getByRole("button", { name: "Resume" }).press("Enter");
  await expect(page.getByRole("region", { name: "Transcript" })).toContainText(saved.state.transcript[0].answer);
  await page.getByRole("link", { name: "Profile" }).click();

  // First the request is lost. On explicit retry the write commits, but the response is lost.
  const envelopes: string[] = [];
  await page.route("**/api/progress", async route => {
    envelopes.push(route.request().postData()!);
    if (envelopes.length === 1) { await route.abort("failed"); return; }
    const response = await route.fetch();
    expect(response.headers()["readback-receipt"]).toBe("created");
    await route.abort("failed");
  });
  await restart.press("Enter");
  await confirm.press("Enter");
  const retry = page.getByRole("button", { name: "Retry restart" });
  await expect(retry).toBeEnabled();
  await expect(restart).toHaveCount(0);
  expect(await (await page.request.get(viewPath)).json()).toEqual(saved);
  await retry.press("Enter");
  await expect(page.getByRole("heading", { name: "Case briefing" })).toBeVisible();
  await expect(page.getByText(/You have 12 shared turns/)).toBeVisible();
  await expect(page.getByRole("region", { name: "Case documents" }).getByRole("listitem")).toHaveCount(2);
  expect(writes).toEqual(["restart", "restart"]);
  expect(envelopes).toHaveLength(2);
  expect(envelopes[1]).toEqual(envelopes[0]);
  const fresh = await (await page.request.get(viewPath)).json();
  expect(fresh.state.attemptId).not.toBe(saved.state.attemptId);
  expect(fresh).toEqual({ ...original, revision: saved.revision + 1, state: { ...original.state, attemptId: fresh.state.attemptId } });
});

test("a lost discovery response reconciles silently after another tab replaces the attempt", async ({ page, player, baseURL }) => {
  expect(player.username).toBeTruthy();
  await page.addInitScript(() => document.addEventListener("play", event => {
    if (event.target instanceof HTMLAudioElement) sessionStorage.setItem("heard-discovery", "yes");
  }, true));
  const briefing = await openBriefing(page);
  await page.getByRole("button", { name: "Enter interview register" }).click();
  await page.getByRole("button", { name: "June Park" }).click();
  await page.route("**/api/progress", async route => {
    const response = await route.fetch();
    const { current, outcome } = await response.json();
    expect(outcome.discovered).toEqual(["E3"]);
    const restarted = await page.request.post("/api/progress", { headers: { Origin: baseURL! }, data: {
      caseId: current.caseId, expectedRevision: current.revision, actionId: randomUUID(), action: { type: "restart" },
    } });
    expect(restarted.ok()).toBe(true);
    await route.abort("failed");
  });
  await page.getByRole("button", { name: /Are there records of movement/ }).press("Enter");
  await expect(page.getByRole("heading", { name: "Case briefing" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Filing slip" })).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem("heard-discovery"))).toBeNull();
  const saved = await (await page.request.get(viewPath)).json();
  expect(saved.state.attemptId).not.toBe(briefing.state.attemptId);
  expect(saved.state).toEqual({ ...briefing.state, attemptId: saved.state.attemptId });
});
