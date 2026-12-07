import { expect } from "@playwright/test";
import data from "../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json";
import { openBriefing, test, viewPath } from "../support/saved-briefing";

test("20 warm hint requests meet NFR-6 from keyboard activation to readable guidance", async ({ page, player, browser }) => {
  expect(player.username).toBeTruthy();
  await openBriefing(page);
  await page.getByRole("button", { name: "Enter interview register" }).click();
  const hint = page.getByRole("button", { name: "Hint", exact: true });
  const dialog = page.getByRole("dialog", { name: "Hint" });
  const guidance = dialog.getByText(data.hint_rules.find(rule => rule.id === "H-landing")!.text, { exact: true });
  const close = dialog.getByRole("button", { name: "Close hint" });
  await expect(hint).toBeEnabled();
  const read = async () => (await page.request.get(viewPath)).json();
  const before = await read();
  const samples: number[] = [];
  for (let i = 0; i <= 20; i++) {
    await hint.focus();
    const start = performance.now();
    await page.keyboard.press("Enter");
    await expect(guidance).toBeVisible();
    await expect(close).toBeFocused();
    if (i > 0) samples.push(Math.ceil(performance.now() - start));
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  }
  console.log(`Hint NFR-6 / ${browser.browserType().name()} ${browser.version()} / milliseconds: ${JSON.stringify(samples)}`);
  expect(samples.filter(ms => ms <= 2000).length).toBeGreaterThanOrEqual(19);
  expect(await read()).toEqual(before);
});
