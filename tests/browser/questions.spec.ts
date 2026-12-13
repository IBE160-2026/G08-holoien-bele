import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import type { ProgressCommand } from "../../src/shared/progress";
import { test, openBriefing, viewPath } from "../support/saved-briefing";

const landing = "Landing and intercom record";
const archive = "Archive attendance record";
const question = (page: Page, text: string) => page.getByRole("region", { name: "Questions" }).getByRole("button", { name: text, exact: false });

async function interviewJune(page: Page) {
  await page.addInitScript(() => {
    document.addEventListener("play", event => {
      if (event.target instanceof HTMLAudioElement) sessionStorage.setItem("observed-plays", String(1 + Number(sessionStorage.getItem("observed-plays"))));
    }, true);
  });
  await openBriefing(page);
  await page.getByRole("button", { name: "Enter interview register" }).click();
  await page.getByRole("button", { name: "June Park" }).click();
  await expect(page.getByRole("region", { name: "Questions" }).getByRole("button")).toHaveCount(4);
}
const plays = (page: Page) => page.evaluate(() => Number(sessionStorage.getItem("observed-plays")));

test("evidence rows wrap the title between words and keep Open on one line", async ({ page, player }) => {
  expect(player.username).toBeTruthy();
  await interviewJune(page);
  await question(page, "Are there records of movement").click();
  const row = page.getByRole("region", { name: "Evidence file" }).getByRole("listitem").filter({ hasText: landing });
  await expect(row).toContainText("New");
  for (const width of [800, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const layout = await row.evaluate(item => {
      const range = document.createRange();
      const title = item.querySelector("span")!.firstChild!;
      range.selectNodeContents(title);
      const titleLines = range.getClientRects().length;
      const splitWords = [...title.textContent!.matchAll(/\S+/g)].filter(match => {
        range.setStart(title, match.index);
        range.setEnd(title, match.index + match[0].length);
        return range.getClientRects().length > 1;
      }).map(match => match[0]);
      range.selectNodeContents(item.querySelector("button")!);
      return { titleLines, splitWords, buttonLines: range.getClientRects().length };
    });
    expect(layout.titleLines).toBeGreaterThan(1);
    expect(layout.splitWords).toEqual([]);
    expect(layout.buttonLines).toBe(1);
  }
});

for (const sound of [true, false]) {
  test(`committed discoveries, unread history and keyboard return with sound ${sound ? "on" : "off"}`, async ({ page, player }) => {
    expect(player.username).toBeTruthy();
    await interviewJune(page);
    const preference = page.getByRole("button", { name: /Evidence sound/ });
    if (!sound) await preference.press("Enter");
    await expect(preference).toHaveAttribute("aria-pressed", String(sound));
    const file = page.getByRole("region", { name: "Evidence file" });
    const slip = page.getByRole("complementary", { name: "Filing slip" });
    const live = page.locator('[aria-live="polite"]').filter({ hasText: "New evidence filed" });
    const askLanding = question(page, "Are there records of movement");
    const writes: string[] = [];
    page.on("request", request => {
      if (request.url().endsWith("/api/progress") && request.method() === "POST") writes.push(request.postDataJSON().action.type);
    });
    await askLanding.press("Enter");
    await expect(slip).toContainText(landing);
    await expect(live).toContainText(landing);
    await expect(file.getByText("New", { exact: true })).toHaveCount(1);
    if (sound) await expect.poll(() => plays(page)).toBe(1);
    await expect(page.getByRole("region", { name: "Questions" })).toContainText("11 turns remaining");
    await question(page, "Can you check Elias").press("Enter");
    await expect(slip).toContainText(archive);
    await expect(file.getByText("New", { exact: true })).toHaveCount(2);
    await expect.poll(() => plays(page)).toBe(sound ? 2 : 0);
    const beforeRead = await (await page.request.get(viewPath)).json();
    const opener = slip.getByRole("button", { name: "Open " + archive });
    await opener.press("Enter");
    const doc = page.getByRole("dialog", { name: archive });
    await expect(doc.getByRole("button", { name: "Close document" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();

    await expect(opener).toBeEnabled();
    await expect(file.getByRole("listitem").filter({ hasText: archive }).getByText("New", { exact: true })).toHaveCount(0);
    expect(await (await page.request.get(viewPath)).json()).toEqual(beforeRead);
    expect(writes).toEqual(["ask", "ask"]);
    await question(page, "Who could enter").press("Enter");
    await expect(page.getByRole("region", { name: "Turn budget" })).toContainText("9 turns remaining");
    const afterTurn = await (await page.request.get(viewPath)).json();
    expect(afterTurn.revision).toBe(beforeRead.revision + 1);
    expect(afterTurn.state.evidence.find((card: { title: string }) => card.title === archive).unread).toBe(false);
    await page.getByRole("link", { name: "Profile" }).press("Enter");
    await expect(page).toHaveURL(/\/profile$/);
    const resume = page.getByRole("button", { name: "Resume" });
    await expect(resume).toBeEnabled();
    await resume.press("Enter");
    await expect(page).toHaveURL(/\/interview$/);
    await expect(askLanding).toBeEnabled();
    await expect(slip).toHaveCount(0);
    await page.reload();
    await expect(preference).toHaveAttribute("aria-pressed", String(sound));
    await expect(file.getByRole("listitem").filter({ hasText: landing })).toContainText("New");
    await expect(live).toHaveCount(0);
    const transcript = page.getByRole("region", { name: "Transcript" });
    await expect(transcript.getByText("Q.", { exact: true })).toHaveCount(3);
    await expect(transcript.getByText("A.", { exact: true })).toHaveCount(3);
    await expect(transcript).not.toContainText(/Line \d+ ·/);
    const saved = await (await page.request.get(viewPath)).json();
    await expect(askLanding).toContainText("Read again free");
    await expect(askLanding).toBeEnabled();
    await askLanding.press("Enter");
    const review = page.getByRole("dialog", { name: "Previous testimony" });
    await expect(review).toContainText(saved.state.transcript[0].answer);
    await expect(review).not.toContainText(/Line \d+ ·/);
    await page.keyboard.press("Escape");
    await expect(askLanding).toBeFocused();
    expect(await (await page.request.get(viewPath)).json()).toEqual(saved);
    const fileOpener = file.getByRole("button", { name: "Open " + landing });
    await fileOpener.press("Enter");
    await page.getByRole("button", { name: "Close document" }).press("Enter");
    await expect(fileOpener).toBeFocused();
    await expect(file.getByText("New", { exact: true })).toHaveCount(0);
    expect(await plays(page)).toBe(sound ? 2 : 0);
    expect(await (await page.request.get(viewPath)).json()).toEqual(saved);
    expect(writes).toEqual(["ask", "ask", "ask"]);
  });
}

test("missing, lost, replayed and stale question requests retain their saved history and silence receipts", async ({ page, player, baseURL }) => {
  expect(player.username).toBeTruthy();
  await interviewJune(page);
  const envelopes: ProgressCommand[] = [];
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/progress", async route => {
    envelopes.push(route.request().postDataJSON());
    if (envelopes.length === 1) { await gate; await route.abort("failed"); return; }
    if (envelopes.length === 2) {
      expect((await route.fetch()).status()).toBe(200);
      await route.abort("failed"); return;
    }
    if (envelopes.length === 3) {
      expect((await route.fetch()).headers()["readback-receipt"]).toBe("created");
      const replay = await route.fetch();
      expect(replay.headers()["readback-receipt"]).toBe("replayed");
      await route.fulfill({ response: replay }); return;
    }
    await route.continue();
  });
  const first = question(page, "Are there records of movement");
  await first.press("Enter");
  try {
    await expect(page.getByRole("status")).toHaveText("Saving your progress…");
    await expect(first).toBeDisabled();
    await first.dispatchEvent("click");
    expect(envelopes).toHaveLength(1);
  } finally { release(); }
  const retry = page.getByRole("button", { name: "Retry original action" });
  await expect(retry).toBeEnabled();
  await expect(first).toBeDisabled();
  await retry.press("Enter");
  await expect(first).toContainText("Read again free");
  expect(envelopes[1]).toEqual(envelopes[0]);
  await question(page, "Can you check Elias").press("Enter");
  await expect(page.getByRole("region", { name: "Turn budget" }).locator("strong")).toHaveText("10 turns remaining");
  await expect(page.getByRole("complementary", { name: "Filing slip" })).toHaveCount(0);
  await expect(page.getByText("New", { exact: true })).toHaveCount(2);
  expect(await plays(page)).toBe(0);
  const saved = await (await page.request.get(viewPath)).json();
  const elsewhere = await page.request.post("/api/progress", { headers: { Origin: baseURL! }, data: {
    caseId: saved.caseId, expectedRevision: saved.revision, actionId: randomUUID(),
    action: { type: "ask", witnessId: "june", questionId: "J-Q1" },
  } });
  expect(elsewhere.status()).toBe(200);
  await question(page, "Who could enter").press("Enter");
  await expect(page.getByRole("status")).toContainText("Case progress changed");
  await page.getByRole("link", { name: "Refresh case" }).click();
  await expect(page.getByRole("region", { name: "Turn budget" }).locator("strong")).toHaveText("9 turns remaining");
  await expect(question(page, "Who could enter")).toContainText("1 turn");
  expect((await (await page.request.get(viewPath)).json()).state.transcript).toHaveLength(3);
  expect(await plays(page)).toBe(0);
});

test("at zero turns the resumed register keeps testimony free and disables new follow-ups", async ({ page, player, baseURL }) => {
  expect(player.username).toBeTruthy();
  await interviewJune(page);
  let saved = await (await page.request.get(viewPath)).json();
  async function commit(action: ProgressCommand["action"]) {
    const response = await page.request.post("/api/progress", { headers: { Origin: baseURL! }, data: {
      caseId: saved.caseId, actionId: randomUUID(), expectedRevision: saved.revision, action,
    } });
    expect(response.status()).toBe(200);
    saved = (await response.json()).current;
  }
  for (const witnessId of ["nora", "elias", "june"]) {
    await commit({ type: "select-witness", witnessId });
    for (const opening of saved.state.questions.slice(0, 4)) {
      await commit({ type: "ask", witnessId, questionId: opening.id });
    }
  }
  await page.reload();
  const review = question(page, "Are there records of movement");
  await expect(page.getByRole("region", { name: "Questions" })).toContainText("0 turns remaining");
  await expect(question(page, "Could someone have entered")).toBeDisabled();
  await expect(review).toBeEnabled();
  await review.press("Enter");
  await expect(page.getByRole("dialog", { name: "Previous testimony" })).toContainText(saved.state.transcript[9].answer);
  await page.keyboard.press("Escape");
  await expect(review).toBeFocused();
  expect(await (await page.request.get(viewPath)).json()).toEqual(saved);
  await expect(page.getByRole("region", { name: "Transcript" }).getByText("A.", { exact: true })).toHaveCount(4);
});

test("closing a document respects the player's next focus move before the native close event arrives", async ({ page, player }) => {
  expect(player.username).toBeTruthy();
  await interviewJune(page);
  await page.getByRole("button", { name: "Open Incident summary" }).click();
  const reader = page.getByRole("dialog", { name: "Incident summary" });
  await expect(reader.getByRole("button", { name: "Close document" })).toBeFocused();
  await reader.evaluate(element => new Promise<void>(resolve => {
    const close = element.querySelector("button")!;
    const profile = document.querySelector<HTMLAnchorElement>('nav a[href="/profile"]')!;
    element.addEventListener("close", () => requestAnimationFrame(() => resolve()), { once: true });
    close.click();
    profile.focus();
  }));
  await expect(page.getByRole("link", { name: "Profile" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole("button", { name: "Resume" })).toBeEnabled();
});

test("Evidence sound becomes interactive with the saved preference after hydration", async ({ page, player }) => {
  expect(player.username).toBeTruthy();
  await interviewJune(page);
  const preference = page.getByRole("button", { name: /Evidence sound/ });
  await preference.click();
  await expect(preference).toHaveAttribute("aria-pressed", "false");
  let resumeScripts!: () => void;
  const scripts = new Promise<void>(resolve => { resumeScripts = resolve; });
  await page.route("**/_next/static/**/*.js*", async route => {
    await scripts;
    await route.continue();
  });
  await page.reload({ waitUntil: "commit" });
  try {
    await expect(preference).toBeDisabled();
    await expect(preference).toHaveText("Evidence sound");
  } finally { resumeScripts(); }
  await expect(preference).toBeEnabled();
  await expect(preference).toHaveAttribute("aria-pressed", "false");
  await preference.press("Enter");
  await expect(preference).toHaveAttribute("aria-pressed", "true");
});
