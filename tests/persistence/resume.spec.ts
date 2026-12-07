import { execFileSync } from "node:child_process";
import { expect } from "@playwright/test";
import { test, openBriefing, viewPath } from "../support/saved-briefing";

function containerId(service: string) {
  return execFileSync("docker", ["compose", "ps", "-q", service], { encoding: "utf8" }).trim();
}

function dataVolume(db: string) {
  return execFileSync("docker", ["inspect", "--format",
    '{{range .Mounts}}{{if eq .Destination "/var/lib/postgresql/data"}}{{.Name}}{{end}}{{end}}', db],
  { encoding: "utf8" }).trim();
}

test("Profile resumes the replayed briefing and reconciles its previous verdict after container recreation", async ({ page, player }) => {
  test.setTimeout(240_000);
  const original = await openBriefing(page);
  await page.getByRole("button", { name: "Enter interview register" }).click();
  await page.getByRole("button", { name: "Make accusation" }).click();
  await page.getByRole("radio", { name: "June Park" }).check();
  await page.getByRole("button", { name: "Review accusation" }).click();
  const verdictResponse = page.waitForResponse(response => response.url().endsWith("/api/progress")
    && response.request().postDataJSON().action.type === "accuse");
  await page.getByRole("button", { name: "Confirm accusation" }).click();
  const terminal = await (await verdictResponse).json();
  await page.getByRole("link", { name: "Return to Profile" }).click();
  await page.getByRole("button", { name: "Replay", exact: true }).click();
  await page.getByRole("button", { name: "Confirm replay" }).click();
  await expect(page.getByRole("heading", { name: "Case briefing" })).toBeVisible();
  const saved = await (await page.request.get(viewPath)).json();
  expect(saved.state.attemptId).not.toBe(original.state.attemptId);
  expect(saved).toEqual({ ...original, revision: terminal.current.revision + 1,
    state: { ...original.state, attemptId: saved.state.attemptId } });
  const app = containerId("app");
  const db = containerId("db");
  const volume = dataVolume(db);
  expect(volume).toBeTruthy();
  execFileSync("docker", ["compose", "up", "--force-recreate", "--wait", "--wait-timeout", "180"], { stdio: "inherit" });
  expect(containerId("app")).not.toBe(app);
  expect(containerId("db")).not.toBe(db);
  expect(dataVolume(containerId("db"))).toBe(volume);

  await page.goto("/profile");
  await expect(page.getByText(player.username, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Resume" }).press("Enter");
  await expect(page.getByText(saved.state.briefing)).toBeVisible();
  for (const card of saved.state.evidence) {
    await expect(page.getByRole("button", { name: "Open " + card.title })).toBeEnabled();
  }
  expect(await (await page.request.get(viewPath)).json()).toEqual(saved);
  expect(await (await page.request.get(viewPath + "/receipts/" + terminal.outcome.actionId)).json())
    .toEqual({ outcome: terminal.outcome, current: saved });
});

test("warm single-player Resume meets NFR-6", async ({ page, browser, player }) => {
  test.setTimeout(240_000);
  const saved = await openBriefing(page);
  const resume = page.getByRole("button", { name: "Resume" });
  const card = saved.state.evidence[0];
  const reader = page.getByRole("dialog", { name: card.title });
  async function prepare() {
    await page.goto("/profile");
    await expect(page.getByText(player.username, { exact: true })).toBeVisible();
    await expect(resume).toBeEnabled();
    await resume.focus();
  }
  async function openSavedDocument() {
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Open " + card.title }).click({ timeout: 5_000 });
    await reader.getByText(card.text, { exact: true }).waitFor({ state: "visible", timeout: 5_000 });
  }
  // Warm up the route and hydration. A working document reader demonstrates usable UI.
  await prepare();
  await openSavedDocument();
  const samples: (number | null)[] = [];
  for (let sample = 0; sample < 20; sample++) {
    await prepare();
    const start = performance.now();
    try {
      await openSavedDocument();
      samples.push(Math.ceil(performance.now() - start));
    } catch (error) {
      console.error(`Resume sample ${sample + 1} failed`, error);
      samples.push(null);
    }
  }
  console.log(`Resume NFR-6 / ${browser.browserType().name()} ${browser.version()} / milliseconds: ${JSON.stringify(samples)}`);
  expect(samples.filter(ms => ms !== null && ms <= 2000).length).toBeGreaterThanOrEqual(19);
  expect(await (await page.request.get(viewPath)).json()).toEqual(saved);
});
