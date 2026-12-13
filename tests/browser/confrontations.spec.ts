import { randomUUID } from "node:crypto";
import type { ActiveView, ProgressAction } from "../../src/shared/progress";
import { expect, type Page } from "@playwright/test";
import data from "../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json";
import { openBriefing, test, viewPath } from "../support/saved-briefing";

const file = (page: Page) => page.getByRole("region", { name: "Evidence file" });
const read = async (page: Page) => (await page.request.get(viewPath)).json();
const plays = (page: Page) => page.evaluate(() => Number(sessionStorage.getItem("plays")));
async function start(page: Page) {
  await page.addInitScript(() => {
    document.addEventListener("play", event => {
      if (event.target instanceof HTMLAudioElement) sessionStorage.setItem("plays", String(1 + Number(sessionStorage.getItem("plays"))));
    }, true);
  });
  await openBriefing(page);
  await page.getByRole("button", { name: "Enter interview register" }).click();
  await expect(file(page).getByRole("button").first()).toBeEnabled();
}
async function select(page: Page, id: string) {
  const person = data.characters.find(e => e.id === id)!;
  const control = page.getByRole("button", { name: person.name, exact: true });
  await expect(control).toBeEnabled();
  if ((await control.getAttribute("aria-pressed")) !== "true") await control.press("Enter");
  await expect(control).toHaveAttribute("aria-pressed", "true");
}
async function play(page: Page, action: string, turns: number) {
  const q = data.questions.find(item => item.id === action);
  if (q) {
    await select(page, q.character_id);
    const button = page.getByRole("region", { name: "Questions" }).getByRole("button", { name: q.prompt, exact: false });
    await expect(button).toBeEnabled();
    await button.press("Enter");
  } else {
    const pair = data.confrontations.find(item => item.id === action)!;
    await select(page, pair.character_id);
    const card = data.evidence.find(item => item.id === pair.evidence_id)!;
    await file(page).getByRole("button", { name: "Open " + card.title }).press("Enter");
    const present = page.getByRole("button", { name: /Present to .*1 turn/ });
    await expect(present).toBeEnabled();
    await present.press("Enter");
    await page.getByRole("button", { name: "Confirm presentation · 1 turn" }).press("Enter");
  }
  await expect(page.getByRole("region", { name: "Turn budget" }).locator("strong")).toHaveText(turns + " turns remaining");
}
async function repeatPayment(page: Page) {
  const before = await read(page);
  await file(page).getByRole("button", { name: "Open Supplier payment report" }).press("Enter");
  await page.getByRole("button", { name: "Read previous response free" }).press("Enter");
  const previous = before.state.transcript.filter((e: { evidenceId?: string }) => e.evidenceId === "E4").at(-1);
  await expect(page.locator("#answer-nora-" + (previous.line + 1))).toBeFocused();
  expect(await read(page)).toEqual(before);
}

for (const route of [
  ["E-Q2", "J-Q2", "C-nora-E3", "C-nora-E4"],
  ["N-Q1", "J-Q1", "J-Q2", "J-Q3", "E-Q1", "E-Q2", "C-nora-E3", "N-F1", "C-nora-E4"],
]) {
  test(`the ${route.length}-turn proof path preserves testimony, files the admission and stays active`, async ({ page, player }) => {
    expect(player.username).toBeTruthy();
    await start(page);
    const muted = route.length === 9;
    if (muted) await page.getByRole("button", { name: /Evidence sound/ }).press("Enter");
    for (const [i, action] of route.entries()) await play(page, action, 11 - i);
    const presented = page.getByRole("region", { name: "Transcript" }).getByText("Presented: Supplier payment report", { exact: true });
    await expect(presented.getByText("Presented:", { exact: true })).toHaveCSS("font-weight", "700");
    await expect(presented).toHaveCSS("font-weight", "400");
    const result = await read(page);
    expect(result.state.phase).toBe("register");
    expect(result.state.transcript).toHaveLength(route.length);
    for (const id of data.required_proof) expect(result.state.evidence).toContainEqual(expect.objectContaining({ id }));
    const admission = data.evidence.find(item => item.id === "E5")!;
    const slip = page.getByRole("complementary", { name: "Filing slip" });
    await expect(slip).toContainText(admission.title);
    await expect(page.locator('[aria-live="polite"]')).toContainText(admission.title);
    await expect.poll(() => plays(page)).toBe(muted ? 0 : 3);
    await repeatPayment(page);
    await page.reload();
    const open = file(page).getByRole("button", { name: "Open " + admission.title });
    await expect(open).toBeEnabled();
    await expect(file(page).getByRole("listitem").filter({ hasText: admission.title })).toContainText("New");
    const before = await read(page);
    await open.press("Enter");
    await expect(page.getByRole("button", { name: "Close document" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(open).toBeFocused();
    await expect(file(page).getByRole("listitem").filter({ hasText: admission.title }).getByText("New", { exact: true })).toHaveCount(0);
    expect(await read(page)).toEqual(before);
    expect(await plays(page)).toBe(muted ? 0 : 3);
  });
}

test("payments first still earns the admission on the landing record and recovers a lost receipt", async ({ page, player }) => {
  expect(player.username).toBeTruthy();
  await start(page);
  await play(page, "E-Q2", 11);
  await play(page, "C-nora-E4", 10);
  await repeatPayment(page);
  const deflection = (await read(page)).state.transcript.at(-1);
  await play(page, "J-Q2", 9);
  await expect.poll(() => plays(page)).toBe(2);
  await page.route("**/api/progress", async route => {
    if (route.request().postDataJSON().action.type !== "confront") { await route.continue(); return; }
    expect((await route.fetch()).headers()["readback-receipt"]).toBe("created");
    await route.abort("failed");
  });
  await play(page, "C-nora-E3", 8);
  await repeatPayment(page);
  const state = (await read(page)).state;
  expect(state.transcript).toContainEqual(deflection);
  expect(state.transcript).toHaveLength(4);
  expect(state.transcript.at(-1)).toMatchObject({ witnessId: "nora", evidenceId: "E3",
    answer: data.confrontations.find(pair => pair.id === "C-nora-E3")!.responses.find(response => response.id === "C-nora-E3-admission")!.text });
  expect(state.evidence.filter((card: { id: string }) => card.id === "E5")).toHaveLength(1);
  await expect(page.getByRole("complementary", { name: "Filing slip" })).toHaveCount(0);
  expect(await plays(page)).toBe(2);
});

test("each interviewee can see a document once, with a reason on hover and keyboard focus", async ({ page, player, isMobile }) => {
  expect(player.username).toBeTruthy();
  await start(page);
  await play(page, "C-nora-E1", 11);
  await page.reload();
  const open = file(page).getByRole("button", { name: "Open Incident summary" });
  await open.click();
  const reader = page.getByRole("dialog", { name: "Incident summary" });
  const present = reader.getByRole("button", { name: /Present to Nora Reed/ });
  const hint = reader.getByRole("tooltip");
  await expect(present).toBeDisabled();
  if (!isMobile) {
    await present.hover();
    await expect(hint).toHaveText("Already presented to Nora Reed.");
    await expect(hint).toBeVisible();
    await reader.getByRole("heading").hover();
  }
  await present.focus();
  await expect(present).toBeFocused();
  await expect(hint).toBeVisible();
  await expect(present).toHaveAccessibleDescription("Already presented to Nora Reed.");
  const saved = await read(page);
  let writes = 0;
  page.on("request", request => {
    if (request.method() === "POST" && new URL(request.url()).pathname === "/api/progress") writes++;
  });
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Present this document?" })).toHaveCount(0);
  await reader.getByRole("button", { name: "Read previous response free" }).click();
  await expect(page.locator("#answer-nora-2")).toBeFocused();
  expect(writes).toBe(0);
  expect(await read(page)).toEqual(saved);
  await play(page, "C-june-E1", 10);
  expect(writes).toBe(1);
  const witnesses = (await read(page)).state.transcript.map((entry: { witnessId: string }) => entry.witnessId);
  expect(witnesses).toEqual(["nora", "june"]);
  await select(page, "nora");
  await open.click();
  await expect(present).toBeDisabled();
});

test("compare beside testimony or choose from a quoted line, change document and cancel without spending", async ({ page, player, isMobile }) => {
  expect(player.username).toBeTruthy();
  await start(page);
  await play(page, "N-Q1", 11);
  const before = await read(page);
  const entry = before.state.transcript[0];
  const choose = page.getByRole("button", { name: "Choose a document" });
  const open = file(page).getByRole("button", { name: "Open Incident summary" });
  const origin = isMobile ? choose : open;
  await origin.scrollIntoViewIfNeeded();
  await origin.focus();
  const scroll = await page.evaluate(() => scrollY);
  await origin.press("Enter");
  if (isMobile) {
    const picker = page.getByRole("dialog", { name: "Choose a document" });
    await expect(picker).toContainText("Nora Reed");
    await expect(picker).not.toContainText(/Line \d+/);
    await expect(picker).toContainText(entry.answer);
    await expect(picker.getByRole("button", { name: /Present to/ })).toHaveCount(0);
    await picker.getByRole("button", { name: "Open Incident summary" }).press("Enter");
  } else {
    await expect(choose).toHaveCount(0);
    const sheet = await page.getByRole("article").boundingBox();
    const reader = await page.getByRole("dialog", { name: "Incident summary" }).boundingBox();
    expect(reader!.x).toBeGreaterThanOrEqual(sheet!.x + sheet!.width);
    expect(await page.getByRole("dialog", { name: "Incident summary" }).evaluate(el => el.matches(":modal"))).toBe(false);
  }
  await page.getByRole("button", { name: "Change document" }).press("Enter");
  const picker = page.getByRole("dialog", { name: "Choose a document" });
  await picker.getByRole("button", { name: "Open Appointment note" }).press("Enter");
  const present = page.getByRole("button", { name: "Present to Nora Reed · 1 turn" });
  await present.press("Enter");
  const confirm = page.getByRole("dialog", { name: "Present this document?" });
  await expect(confirm).toContainText("for 1 turn");
  await confirm.getByRole("button", { name: "Cancel" }).press("Enter");
  await expect(present).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(origin).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  expect(await read(page)).toEqual(before);
  if (isMobile) {
    await choose.press("Enter");
    await page.setViewportSize({ width: 1100, height: 800 });
    await page.getByRole("button", { name: "Return to testimony" }).press("Enter");
    await expect(page.locator("#answer-nora-2")).toBeFocused();
  }
});

test("an exhausted interview keeps the saved presentation free and disables a new one", async ({ page, player, baseURL }) => {
  expect(player.username).toBeTruthy();
  const briefing = await openBriefing(page);
  let revision = briefing.revision;
  async function act(action: ProgressAction): Promise<ActiveView> {
    const reply = await page.request.post("/api/progress", { headers: { Origin: baseURL! }, data: {
      caseId: data.case_id, actionId: randomUUID(), expectedRevision: revision, action,
    } });
    expect(reply.status()).toBe(200);
    const { current } = await reply.json();
    revision = current.revision;
    return current.state;
  }
  await act({ type: "enter-register" });
  await act({ type: "select-witness", witnessId: "nora" });
  await act({ type: "confront", witnessId: "nora", evidenceId: "E1" });
  for (const witnessId of ["june", "elias", "nora"]) {
    let state = await act({ type: "select-witness", witnessId });
    for (const option of state.questions.slice(0, 4)) {
      if (!state.turns) break;
      state = await act({ type: "ask", witnessId, questionId: option.id });
    }
  }
  const before = await read(page);
  expect(before.state.turns).toBe(0);
  await page.goto("/interview");
  const open = file(page).getByRole("button", { name: "Open Appointment note" });
  await expect(open).toBeEnabled();
  await open.press("Enter");
  await expect(page.getByRole("button", { name: "Present to Nora Reed · 1 turn" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await file(page).getByRole("button", { name: "Open Incident summary" }).press("Enter");
  await page.getByRole("button", { name: "Read previous response free" }).press("Enter");
  await expect(page.locator("#answer-nora-2")).toBeFocused();
  expect(await read(page)).toEqual(before);
});
